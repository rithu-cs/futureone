from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os, uuid, hmac, hashlib, secrets, logging, io
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

# ---------- Logging ----------
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
log = logging.getLogger("futureone")

# ---------- DB ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ---------- Constants ----------
JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALG = "HS256"
PAYMENT_MOCK = os.environ.get("PAYMENT_MOCK_MODE", "true").lower() == "true"

# ---------- App ----------
app = FastAPI(title="FutureOne LMS")
api = APIRouter(prefix="/api")

UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,  # using bearer token also (frontend stores in localStorage)
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Helpers ----------
def now_iso():
    return datetime.now(timezone.utc).isoformat()

def gen_id():
    return str(uuid.uuid4())

def hash_pw(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()

def verify_pw(p: str, h: str) -> bool:
    try:
        return bcrypt.checkpw(p.encode(), h.encode())
    except Exception:
        return False

def make_token(user_id: str, role: str, kind="access") -> str:
    exp = datetime.now(timezone.utc) + (timedelta(days=7) if kind == "refresh" else timedelta(days=1))
    return jwt.encode({"sub": user_id, "role": role, "type": kind, "exp": exp}, JWT_SECRET, algorithm=JWT_ALG)

async def get_user_by_id(user_id: str):
    u = await db.users.find_one({"id": user_id}, {"_id": 0})
    return u

async def current_user(request: Request) -> dict:
    token = None
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    if payload.get("type") != "access":
        raise HTTPException(401, "Invalid token type")
    user = await get_user_by_id(payload["sub"])
    if not user:
        raise HTTPException(401, "User not found")
    user.pop("password_hash", None)
    return user

def require_role(*roles):
    async def dep(user: dict = Depends(current_user)):
        if user.get("role") not in roles:
            raise HTTPException(403, "Forbidden")
        return user
    return dep

def set_auth_cookies(resp: Response, user_id: str, role: str):
    access = make_token(user_id, role, "access")
    refresh = make_token(user_id, role, "refresh")
    resp.set_cookie("access_token", access, httponly=True, samesite="lax", max_age=60*60*24, path="/")
    resp.set_cookie("refresh_token", refresh, httponly=True, samesite="lax", max_age=60*60*24*7, path="/")
    return access, refresh

# ---------- Schemas ----------
class RegisterIn(BaseModel):
    full_name: str
    email: EmailStr
    mobile: str
    password: str

class LoginIn(BaseModel):
    identifier: str  # email or mobile
    password: str

class GoogleLoginIn(BaseModel):
    session_id: Optional[str] = None  # for Emergent Google auth (future)

class CourseIn(BaseModel):
    title: str
    slug: str
    description: str
    price: int = 999
    thumbnail: Optional[str] = None
    category: Optional[str] = "General"
    is_published: bool = True

class LessonIn(BaseModel):
    title: str
    video_url: str
    duration_sec: int = 0
    pdf_url: Optional[str] = None
    order: int = 0

class CouponIn(BaseModel):
    code: str
    discount_percent: int
    active: bool = True
    max_uses: int = 0  # 0 means unlimited

class AnnouncementIn(BaseModel):
    title: str
    message: str
    course_id: Optional[str] = None  # null = global

class ProgressIn(BaseModel):
    lesson_id: str
    watch_percent: float

class CreateOrderIn(BaseModel):
    course_id: str
    coupon_code: Optional[str] = None

class VerifyPaymentIn(BaseModel):
    order_id: str
    razorpay_payment_id: Optional[str] = None
    razorpay_signature: Optional[str] = None

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    mobile: Optional[str] = None

# ---------- Startup: indexes & seed ----------
@app.on_event("startup")
async def on_start():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("mobile")
    await db.courses.create_index("slug", unique=True)
    await db.lessons.create_index([("course_id", 1), ("order", 1)])
    await db.enrollments.create_index([("user_id", 1), ("course_id", 1)], unique=True)
    await db.progress.create_index([("user_id", 1), ("lesson_id", 1)], unique=True)
    await db.payments.create_index("order_id", unique=True)
    await db.certificates.create_index("cert_id", unique=True)
    await db.coupons.create_index("code", unique=True)

    # Seed admin
    admin_email = os.environ["ADMIN_EMAIL"].lower()
    admin = await db.users.find_one({"email": admin_email})
    if not admin:
        await db.users.insert_one({
            "id": gen_id(),
            "full_name": os.environ.get("ADMIN_NAME", "Admin"),
            "email": admin_email,
            "mobile": os.environ.get("ADMIN_MOBILE", ""),
            "password_hash": hash_pw(os.environ["ADMIN_PASSWORD"]),
            "role": "super_admin",
            "created_at": now_iso(),
        })
        log.info("Seeded super admin: %s", admin_email)
    else:
        # keep password in sync
        if not verify_pw(os.environ["ADMIN_PASSWORD"], admin["password_hash"]):
            await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_pw(os.environ["ADMIN_PASSWORD"])}})

    # Seed default courses if none
    count = await db.courses.count_documents({})
    if count == 0:
        defaults = [
            {"title": "Trading Mastery", "slug": "trading-mastery",
             "description": "Master technical analysis, charts, risk management, and live trading psychology with our flagship Trading Mastery program. From the basics of candlesticks to advanced options strategies, build the skill-stack to trade with confidence.",
             "price": 999, "category": "Finance",
             "thumbnail": "https://images.pexels.com/photos/10653941/pexels-photo-10653941.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
             "lesson_count_target": 15},
            {"title": "Digital Marketing Mastery", "slug": "digital-marketing-mastery",
             "description": "End-to-end digital marketing — SEO, Performance Ads (Meta/Google), Content, Email, Funnels and Analytics. Designed for marketers, founders and freelancers ready to drive real growth.",
             "price": 999, "category": "Marketing",
             "thumbnail": "https://images.unsplash.com/photo-1644088379091-d574269d422f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjh8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGJsdWUlMjB0ZWNobm9sb2d5fGVufDB8fHx8MTc4MjA1MTAwMXww&ixlib=rb-4.1.0&q=85",
             "lesson_count_target": 15},
            {"title": "AI Full Stack Development", "slug": "ai-full-stack-development",
             "description": "Build production AI-powered apps with React, FastAPI, MongoDB, and modern LLMs. Project-based, deploy-ready, and built for the future of software engineering.",
             "price": 999, "category": "Technology",
             "thumbnail": "https://images.unsplash.com/photo-1724405143873-cdaa5cac918e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjh8MHwxfHNlYXJjaHwzfHxhYnN0cmFjdCUyMGJsdWUlMjB0ZWNobm9sb2d5fGVufDB8fHx8MTc4MjA1MTAwMXww&ixlib=rb-4.1.0&q=85",
             "lesson_count_target": 20},
        ]
        for d in defaults:
            cid = gen_id()
            await db.courses.insert_one({
                "id": cid,
                "title": d["title"], "slug": d["slug"], "description": d["description"],
                "price": d["price"], "category": d["category"],
                "thumbnail": d["thumbnail"], "is_published": True,
                "created_at": now_iso(),
            })
            # seed sample lessons
            for i in range(1, d["lesson_count_target"] + 1):
                await db.lessons.insert_one({
                    "id": gen_id(),
                    "course_id": cid,
                    "title": f"Lesson {i}: {d['title']} — Module {i}",
                    "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    "duration_sec": 600,
                    "pdf_url": "",
                    "order": i,
                    "created_at": now_iso(),
                })
        log.info("Seeded %d default courses", len(defaults))

# ---------- AUTH ----------
@api.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(400, "Email already registered")
    user = {
        "id": gen_id(),
        "full_name": body.full_name.strip(),
        "email": email,
        "mobile": body.mobile.strip(),
        "password_hash": hash_pw(body.password),
        "role": "student",
        "created_at": now_iso(),
    }
    await db.users.insert_one(user)
    access, refresh = set_auth_cookies(response, user["id"], user["role"])
    out = {k: v for k, v in user.items() if k not in ("password_hash", "_id")}
    return {"user": out, "access_token": access, "refresh_token": refresh}

@api.post("/auth/login")
async def login(body: LoginIn, response: Response):
    ident = body.identifier.lower().strip()
    user = await db.users.find_one({"$or": [{"email": ident}, {"mobile": body.identifier.strip()}]})
    if not user or not verify_pw(body.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    access, refresh = set_auth_cookies(response, user["id"], user["role"])
    out = {k: v for k, v in user.items() if k != "password_hash" and k != "_id"}
    return {"user": out, "access_token": access, "refresh_token": refresh}

@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}

@api.get("/auth/me")
async def me(user: dict = Depends(current_user)):
    return user

@api.post("/auth/google")
async def google_auth(body: GoogleLoginIn, response: Response):
    # Placeholder for Emergent Google Auth integration.
    raise HTTPException(501, "Google login coming soon. Use email/password.")

# ---------- COURSES (public) ----------
@api.get("/courses")
async def list_courses():
    docs = await db.courses.find({"is_published": True}, {"_id": 0}).to_list(100)
    # attach lesson count
    for d in docs:
        d["lesson_count"] = await db.lessons.count_documents({"course_id": d["id"]})
    return docs

@api.get("/courses/{slug_or_id}")
async def course_detail(slug_or_id: str):
    doc = await db.courses.find_one({"$or": [{"slug": slug_or_id}, {"id": slug_or_id}]}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Course not found")
    lessons = await db.lessons.find({"course_id": doc["id"]}, {"_id": 0}).sort("order", 1).to_list(200)
    doc["lessons"] = lessons
    doc["lesson_count"] = len(lessons)
    return doc

# ---------- ENROLLMENTS / DASHBOARD ----------
@api.get("/me/enrollments")
async def my_enrollments(user: dict = Depends(current_user)):
    enrolls = await db.enrollments.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    out = []
    for e in enrolls:
        c = await db.courses.find_one({"id": e["course_id"]}, {"_id": 0})
        if not c:
            continue
        lessons = await db.lessons.find({"course_id": c["id"]}, {"_id": 0}).sort("order", 1).to_list(200)
        total = len(lessons) or 1
        completed = await db.progress.count_documents({"user_id": user["id"], "course_id": c["id"], "completed": True})
        c["progress_percent"] = round((completed / total) * 100, 1)
        c["lesson_count"] = total
        c["completed_lessons"] = completed
        c["enrolled_at"] = e.get("enrolled_at")
        out.append(c)
    return out

@api.get("/me/courses/{course_id}")
async def my_course(course_id: str, user: dict = Depends(current_user)):
    enroll = await db.enrollments.find_one({"user_id": user["id"], "course_id": course_id})
    if not enroll and user.get("role") not in ("super_admin", "staff_admin", "trainer"):
        raise HTTPException(403, "Not enrolled")
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(404, "Course not found")
    lessons = await db.lessons.find({"course_id": course_id}, {"_id": 0}).sort("order", 1).to_list(200)
    progress_docs = await db.progress.find({"user_id": user["id"], "course_id": course_id}, {"_id": 0}).to_list(500)
    pmap = {p["lesson_id"]: p for p in progress_docs}
    # unlock logic: lesson i unlocked if i==0 OR previous lesson watch_percent >= 80
    unlocked = True
    for idx, l in enumerate(lessons):
        p = pmap.get(l["id"], {})
        l["watch_percent"] = p.get("watch_percent", 0)
        l["completed"] = p.get("completed", False)
        l["unlocked"] = unlocked
        unlocked = (p.get("watch_percent", 0) >= 80)
    course["lessons"] = lessons
    total = len(lessons) or 1
    completed_count = sum(1 for l in lessons if l["completed"])
    course["progress_percent"] = round((completed_count / total) * 100, 1)
    course["completed_lessons"] = completed_count
    course["lesson_count"] = total
    return course

@api.post("/me/progress")
async def save_progress(body: ProgressIn, user: dict = Depends(current_user)):
    lesson = await db.lessons.find_one({"id": body.lesson_id})
    if not lesson:
        raise HTTPException(404, "Lesson not found")
    completed = body.watch_percent >= 80
    await db.progress.update_one(
        {"user_id": user["id"], "lesson_id": body.lesson_id},
        {"$set": {
            "user_id": user["id"], "lesson_id": body.lesson_id,
            "course_id": lesson["course_id"],
            "watch_percent": max(body.watch_percent, 0),
            "completed": completed,
            "updated_at": now_iso(),
        }},
        upsert=True,
    )
    # check completion to generate certificate
    if completed:
        total = await db.lessons.count_documents({"course_id": lesson["course_id"]})
        done = await db.progress.count_documents({"user_id": user["id"], "course_id": lesson["course_id"], "completed": True})
        if total > 0 and done >= total:
            await issue_certificate(user["id"], lesson["course_id"])
    return {"ok": True, "completed": completed}

async def issue_certificate(user_id: str, course_id: str):
    existing = await db.certificates.find_one({"user_id": user_id, "course_id": course_id})
    if existing:
        return existing
    user = await db.users.find_one({"id": user_id})
    course = await db.courses.find_one({"id": course_id})
    cert_id = f"FO-{secrets.token_hex(4).upper()}-{datetime.now(timezone.utc).strftime('%Y%m')}"
    cert = {
        "id": gen_id(),
        "cert_id": cert_id,
        "user_id": user_id,
        "course_id": course_id,
        "student_name": user["full_name"],
        "course_title": course["title"],
        "issued_at": now_iso(),
    }
    await db.certificates.insert_one(cert)
    return cert

@api.get("/me/certificates")
async def my_certs(user: dict = Depends(current_user)):
    docs = await db.certificates.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    return docs

@api.get("/certificates/verify/{cert_id}")
async def verify_cert(cert_id: str):
    doc = await db.certificates.find_one({"cert_id": cert_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Certificate not found")
    return doc

@api.get("/certificates/{cert_id}/download")
async def download_cert(cert_id: str, user: dict = Depends(current_user)):
    doc = await db.certificates.find_one({"cert_id": cert_id})
    if not doc:
        raise HTTPException(404, "Not found")
    if doc["user_id"] != user["id"] and user.get("role") not in ("super_admin", "staff_admin"):
        raise HTTPException(403, "Forbidden")
    pdf_buf = generate_cert_pdf(doc)
    return StreamingResponse(pdf_buf, media_type="application/pdf",
                             headers={"Content-Disposition": f'attachment; filename="{cert_id}.pdf"'})

def generate_cert_pdf(cert: dict) -> io.BytesIO:
    from reportlab.lib.pagesizes import landscape, A4
    from reportlab.pdfgen import canvas
    from reportlab.lib.colors import HexColor
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=landscape(A4))
    w, h = landscape(A4)
    # background
    c.setFillColor(HexColor("#050B14"))
    c.rect(0, 0, w, h, fill=1, stroke=0)
    # border
    c.setStrokeColor(HexColor("#2563EB"))
    c.setLineWidth(4)
    c.rect(30, 30, w - 60, h - 60, fill=0, stroke=1)
    c.setStrokeColor(HexColor("#60A5FA"))
    c.setLineWidth(1)
    c.rect(45, 45, w - 90, h - 90, fill=0, stroke=1)
    # title
    c.setFillColor(HexColor("#60A5FA"))
    c.setFont("Helvetica-Bold", 18)
    c.drawCentredString(w/2, h - 90, "FUTUREONE")
    c.setFillColor(HexColor("#94A3B8"))
    c.setFont("Helvetica", 10)
    c.drawCentredString(w/2, h - 108, "Do for Future")
    c.setFillColor(HexColor("#FFFFFF"))
    c.setFont("Helvetica-Bold", 38)
    c.drawCentredString(w/2, h - 170, "Certificate of Completion")
    c.setFillColor(HexColor("#94A3B8"))
    c.setFont("Helvetica", 14)
    c.drawCentredString(w/2, h - 210, "This certifies that")
    c.setFillColor(HexColor("#FFFFFF"))
    c.setFont("Helvetica-Bold", 32)
    c.drawCentredString(w/2, h - 260, cert["student_name"])
    c.setFillColor(HexColor("#94A3B8"))
    c.setFont("Helvetica", 14)
    c.drawCentredString(w/2, h - 295, "has successfully completed")
    c.setFillColor(HexColor("#60A5FA"))
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(w/2, h - 335, cert["course_title"])
    # footer
    c.setFillColor(HexColor("#94A3B8"))
    c.setFont("Helvetica", 10)
    issued = cert["issued_at"][:10]
    c.drawString(80, 90, f"Issued: {issued}")
    c.drawString(80, 75, f"Certificate ID: {cert['cert_id']}")
    # signature
    c.setFillColor(HexColor("#FFFFFF"))
    c.setFont("Helvetica-Oblique", 18)
    c.drawRightString(w - 80, 100, "Rithu")
    c.setStrokeColor(HexColor("#60A5FA"))
    c.line(w - 200, 90, w - 80, 90)
    c.setFillColor(HexColor("#94A3B8"))
    c.setFont("Helvetica", 9)
    c.drawRightString(w - 80, 75, "Founder, FutureOne")
    c.showPage()
    c.save()
    buf.seek(0)
    return buf

# ---------- PAYMENTS ----------
@api.post("/payments/create-order")
async def create_order(body: CreateOrderIn, user: dict = Depends(current_user)):
    course = await db.courses.find_one({"id": body.course_id})
    if not course:
        raise HTTPException(404, "Course not found")
    # already enrolled?
    if await db.enrollments.find_one({"user_id": user["id"], "course_id": course["id"]}):
        raise HTTPException(400, "Already enrolled in this course")
    price = course["price"]
    discount = 0
    coupon_doc = None
    if body.coupon_code:
        coupon_doc = await db.coupons.find_one({"code": body.coupon_code.upper(), "active": True})
        if coupon_doc:
            discount = int(price * coupon_doc["discount_percent"] / 100)
    final_amount = max(price - discount, 0)
    order_id = f"order_{gen_id().replace('-', '')[:14]}"
    razor_order_id = order_id
    if not PAYMENT_MOCK and os.environ.get("RAZORPAY_KEY_ID", "").startswith("rzp_"):
        try:
            import razorpay
            rclient = razorpay.Client(auth=(os.environ["RAZORPAY_KEY_ID"], os.environ["RAZORPAY_KEY_SECRET"]))
            r = rclient.order.create({"amount": final_amount * 100, "currency": "INR", "payment_capture": 1, "receipt": order_id[:40]})
            razor_order_id = r["id"]
        except Exception as e:
            log.exception("razorpay error: %s", e)
    await db.payments.insert_one({
        "id": gen_id(),
        "order_id": razor_order_id,
        "user_id": user["id"],
        "course_id": course["id"],
        "amount": final_amount,
        "currency": "INR",
        "status": "created",
        "coupon_code": body.coupon_code,
        "discount": discount,
        "mock": PAYMENT_MOCK,
        "created_at": now_iso(),
    })
    return {
        "order_id": razor_order_id,
        "amount": final_amount,
        "currency": "INR",
        "course_title": course["title"],
        "key_id": os.environ.get("RAZORPAY_KEY_ID", ""),
        "mock_mode": PAYMENT_MOCK,
    }

@api.post("/payments/verify")
async def verify_payment(body: VerifyPaymentIn, user: dict = Depends(current_user)):
    pay = await db.payments.find_one({"order_id": body.order_id, "user_id": user["id"]})
    if not pay:
        raise HTTPException(404, "Order not found")
    if pay["status"] == "paid":
        return {"ok": True, "already": True}
    # mock mode: always succeed
    if pay.get("mock") or PAYMENT_MOCK:
        await _mark_paid_and_enroll(pay, body.razorpay_payment_id or f"pay_mock_{gen_id()[:8]}")
        return {"ok": True}
    # real signature check
    secret = os.environ["RAZORPAY_KEY_SECRET"]
    msg = f"{body.order_id}|{body.razorpay_payment_id}".encode()
    expected = hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, body.razorpay_signature or ""):
        raise HTTPException(400, "Invalid signature")
    await _mark_paid_and_enroll(pay, body.razorpay_payment_id)
    return {"ok": True}

async def _mark_paid_and_enroll(pay: dict, payment_id: str):
    await db.payments.update_one({"order_id": pay["order_id"]}, {"$set": {
        "status": "paid", "payment_id": payment_id, "paid_at": now_iso()
    }})
    # enroll
    await db.enrollments.update_one(
        {"user_id": pay["user_id"], "course_id": pay["course_id"]},
        {"$setOnInsert": {
            "id": gen_id(), "user_id": pay["user_id"], "course_id": pay["course_id"],
            "enrolled_at": now_iso(), "source_order_id": pay["order_id"],
        }}, upsert=True,
    )
    if pay.get("coupon_code"):
        await db.coupons.update_one({"code": pay["coupon_code"].upper()}, {"$inc": {"uses": 1}})

@api.get("/me/payments")
async def my_payments(user: dict = Depends(current_user)):
    docs = await db.payments.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    for d in docs:
        c = await db.courses.find_one({"id": d["course_id"]}, {"_id": 0, "title": 1})
        d["course_title"] = c["title"] if c else "—"
    return docs

# ---------- COUPONS (validate) ----------
@api.post("/coupons/validate")
async def validate_coupon(body: dict, user: dict = Depends(current_user)):
    code = (body.get("code") or "").upper()
    course_id = body.get("course_id")
    c = await db.coupons.find_one({"code": code, "active": True}, {"_id": 0})
    if not c:
        raise HTTPException(404, "Invalid coupon")
    if c.get("max_uses", 0) > 0 and c.get("uses", 0) >= c["max_uses"]:
        raise HTTPException(400, "Coupon usage limit reached")
    course = await db.courses.find_one({"id": course_id})
    if not course:
        raise HTTPException(404, "Course not found")
    discount = int(course["price"] * c["discount_percent"] / 100)
    return {"code": c["code"], "discount_percent": c["discount_percent"], "discount": discount, "final_amount": course["price"] - discount}

# ---------- ANNOUNCEMENTS ----------
@api.get("/me/announcements")
async def my_announcements(user: dict = Depends(current_user)):
    enrolls = await db.enrollments.find({"user_id": user["id"]}, {"course_id": 1, "_id": 0}).to_list(100)
    course_ids = [e["course_id"] for e in enrolls]
    q = {"$or": [{"course_id": None}, {"course_id": {"$in": course_ids}}]}
    docs = await db.announcements.find(q, {"_id": 0}).sort("created_at", -1).to_list(100)
    return docs

# ---------- PROFILE ----------
@api.put("/me/profile")
async def update_profile(body: ProfileUpdate, user: dict = Depends(current_user)):
    update = {k: v for k, v in body.dict().items() if v is not None}
    if update:
        await db.users.update_one({"id": user["id"]}, {"$set": update})
    u = await get_user_by_id(user["id"])
    u.pop("password_hash", None)
    u.pop("_id", None)
    return u

# ---------- ADMIN ----------
def admin_dep():
    return require_role("super_admin", "staff_admin")

@api.get("/admin/stats")
async def admin_stats(user=Depends(require_role("super_admin", "staff_admin", "trainer"))):
    total_students = await db.users.count_documents({"role": "student"})
    total_courses = await db.courses.count_documents({})
    paid = await db.payments.find({"status": "paid"}, {"amount": 1, "_id": 0}).to_list(5000)
    revenue = sum(p["amount"] for p in paid)
    total_certs = await db.certificates.count_documents({})
    total_enrolls = await db.enrollments.count_documents({})
    return {
        "total_students": total_students,
        "total_courses": total_courses,
        "total_revenue": revenue,
        "total_certificates": total_certs,
        "total_enrollments": total_enrolls,
        "total_payments": len(paid),
    }

@api.get("/admin/students")
async def admin_students(user=Depends(require_role("super_admin", "staff_admin"))):
    students = await db.users.find({"role": "student"}, {"_id": 0, "password_hash": 0}).to_list(1000)
    for s in students:
        s["enrolled_courses"] = await db.enrollments.count_documents({"user_id": s["id"]})
    return students

@api.post("/admin/courses")
async def admin_create_course(body: CourseIn, user=Depends(require_role("super_admin", "staff_admin"))):
    if await db.courses.find_one({"slug": body.slug}):
        raise HTTPException(400, "Slug already exists")
    doc = body.dict()
    doc["id"] = gen_id()
    doc["created_at"] = now_iso()
    await db.courses.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.put("/admin/courses/{course_id}")
async def admin_update_course(course_id: str, body: CourseIn, user=Depends(require_role("super_admin", "staff_admin"))):
    await db.courses.update_one({"id": course_id}, {"$set": body.dict()})
    doc = await db.courses.find_one({"id": course_id}, {"_id": 0})
    return doc

@api.delete("/admin/courses/{course_id}")
async def admin_delete_course(course_id: str, user=Depends(require_role("super_admin"))):
    await db.courses.delete_one({"id": course_id})
    await db.lessons.delete_many({"course_id": course_id})
    return {"ok": True}

@api.post("/admin/courses/{course_id}/lessons")
async def admin_add_lesson(course_id: str, body: LessonIn, user=Depends(require_role("super_admin", "staff_admin", "trainer"))):
    doc = body.dict()
    doc["id"] = gen_id()
    doc["course_id"] = course_id
    doc["created_at"] = now_iso()
    await db.lessons.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.put("/admin/lessons/{lesson_id}")
async def admin_update_lesson(lesson_id: str, body: LessonIn, user=Depends(require_role("super_admin", "staff_admin", "trainer"))):
    await db.lessons.update_one({"id": lesson_id}, {"$set": body.dict()})
    doc = await db.lessons.find_one({"id": lesson_id}, {"_id": 0})
    return doc

@api.delete("/admin/lessons/{lesson_id}")
async def admin_delete_lesson(lesson_id: str, user=Depends(require_role("super_admin", "staff_admin"))):
    await db.lessons.delete_one({"id": lesson_id})
    return {"ok": True}

@api.post("/admin/upload")
async def admin_upload(file: UploadFile = File(...), user=Depends(require_role("super_admin", "staff_admin", "trainer"))):
    ext = (file.filename or "file").split(".")[-1]
    name = f"{gen_id()}.{ext}"
    path = UPLOAD_DIR / name
    content = await file.read()
    path.write_bytes(content)
    return {"url": f"/uploads/{name}", "filename": file.filename}

@api.get("/admin/payments")
async def admin_payments(user=Depends(require_role("super_admin", "staff_admin"))):
    docs = await db.payments.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for d in docs:
        u = await db.users.find_one({"id": d["user_id"]}, {"_id": 0, "full_name": 1, "email": 1})
        c = await db.courses.find_one({"id": d["course_id"]}, {"_id": 0, "title": 1})
        d["student"] = u or {}
        d["course_title"] = c["title"] if c else "—"
    return docs

@api.get("/admin/certificates")
async def admin_certs(user=Depends(require_role("super_admin", "staff_admin"))):
    return await db.certificates.find({}, {"_id": 0}).sort("issued_at", -1).to_list(1000)

# Coupons
@api.get("/admin/coupons")
async def admin_list_coupons(user=Depends(require_role("super_admin", "staff_admin"))):
    return await db.coupons.find({}, {"_id": 0}).to_list(200)

@api.post("/admin/coupons")
async def admin_create_coupon(body: CouponIn, user=Depends(require_role("super_admin", "staff_admin"))):
    code = body.code.upper()
    if await db.coupons.find_one({"code": code}):
        raise HTTPException(400, "Coupon code already exists")
    doc = {"id": gen_id(), "code": code, "discount_percent": body.discount_percent,
           "active": body.active, "max_uses": body.max_uses, "uses": 0, "created_at": now_iso()}
    await db.coupons.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.put("/admin/coupons/{coupon_id}")
async def admin_update_coupon(coupon_id: str, body: CouponIn, user=Depends(require_role("super_admin", "staff_admin"))):
    update = body.dict()
    update["code"] = update["code"].upper()
    await db.coupons.update_one({"id": coupon_id}, {"$set": update})
    return await db.coupons.find_one({"id": coupon_id}, {"_id": 0})

@api.delete("/admin/coupons/{coupon_id}")
async def admin_delete_coupon(coupon_id: str, user=Depends(require_role("super_admin"))):
    await db.coupons.delete_one({"id": coupon_id})
    return {"ok": True}

# Announcements
@api.get("/admin/announcements")
async def admin_list_anns(user=Depends(require_role("super_admin", "staff_admin"))):
    return await db.announcements.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)

@api.post("/admin/announcements")
async def admin_create_ann(body: AnnouncementIn, user=Depends(require_role("super_admin", "staff_admin"))):
    doc = body.dict()
    doc["id"] = gen_id()
    doc["created_at"] = now_iso()
    doc["created_by"] = user["full_name"]
    await db.announcements.insert_one(doc)
    doc.pop("_id", None)
    # send emails if RESEND_API_KEY is configured
    if os.environ.get("RESEND_API_KEY"):
        try:
            import resend
            resend.api_key = os.environ["RESEND_API_KEY"]
            recipients = await db.users.find({"role": "student"}, {"email": 1, "_id": 0}).to_list(2000)
            for r in recipients:
                resend.Emails.send({
                    "from": os.environ.get("FROM_EMAIL", "noreply@futureone.com"),
                    "to": r["email"],
                    "subject": f"[FutureOne] {body.title}",
                    "html": f"<h2>{body.title}</h2><p>{body.message}</p>",
                })
        except Exception as e:
            log.exception("resend email failed: %s", e)
    return doc

@api.delete("/admin/announcements/{ann_id}")
async def admin_delete_ann(ann_id: str, user=Depends(require_role("super_admin", "staff_admin"))):
    await db.announcements.delete_one({"id": ann_id})
    return {"ok": True}

# Reports
@api.get("/admin/reports/revenue")
async def reports_revenue(user=Depends(require_role("super_admin", "staff_admin"))):
    pipe = [
        {"$match": {"status": "paid"}},
        {"$group": {"_id": "$course_id", "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
    ]
    agg = await db.payments.aggregate(pipe).to_list(100)
    out = []
    for r in agg:
        c = await db.courses.find_one({"id": r["_id"]}, {"_id": 0, "title": 1})
        out.append({"course_id": r["_id"], "course_title": c["title"] if c else "—", "revenue": r["total"], "sales": r["count"]})
    return out

# Health
@api.get("/")
async def root():
    return {"app": "FutureOne LMS", "status": "ok"}

# Include router
app.include_router(api)

@app.on_event("shutdown")
async def shutdown():
    client.close()
