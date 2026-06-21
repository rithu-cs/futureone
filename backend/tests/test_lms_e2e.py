"""FutureOne LMS end-to-end backend tests."""
import os, uuid, requests, pytest

BASE = os.environ.get("REACT_APP_BACKEND_URL", "https://edtech-nexus.preview.emergentagent.com").rstrip("/")
API = f"{BASE}/api"

ADMIN = {"identifier": "rithucs10@gmail.com", "password": "Rithu@321"}
SUFFIX = uuid.uuid4().hex[:8]
STUDENT = {
    "full_name": f"Test Student {SUFFIX}",
    "email": f"student_{SUFFIX}@test.com",
    "mobile": f"98765{SUFFIX[:5]}",
    "password": "Test@1234",
}

state = {}

def _hdr(t): return {"Authorization": f"Bearer {t}"}

def test_01_public_courses_list():
    r = requests.get(f"{API}/courses", timeout=20)
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 3
    slugs = [c["slug"] for c in data]
    for s in ["trading-mastery", "digital-marketing-mastery", "ai-full-stack-development"]:
        assert s in slugs, f"Missing seeded course slug: {s}"
    for c in data:
        assert c.get("lesson_count", 0) > 0
    state["courses"] = data

def test_02_course_detail_with_lessons():
    r = requests.get(f"{API}/courses/trading-mastery", timeout=20)
    assert r.status_code == 200
    d = r.json()
    assert d["slug"] == "trading-mastery"
    assert len(d["lessons"]) == 15
    state["tm_course_id"] = d["id"]
    state["tm_lessons"] = d["lessons"]

def test_03_register_student():
    r = requests.post(f"{API}/auth/register", json=STUDENT, timeout=20)
    assert r.status_code == 200, r.text
    j = r.json()
    assert j["user"]["email"] == STUDENT["email"]
    assert j["user"]["role"] == "student"
    assert j["access_token"]
    state["student_token"] = j["access_token"]
    state["student_id"] = j["user"]["id"]

def test_04_login_by_email():
    r = requests.post(f"{API}/auth/login", json={"identifier": STUDENT["email"], "password": STUDENT["password"]}, timeout=20)
    assert r.status_code == 200, r.text
    assert r.json()["user"]["email"] == STUDENT["email"]

def test_05_login_by_mobile():
    r = requests.post(f"{API}/auth/login", json={"identifier": STUDENT["mobile"], "password": STUDENT["password"]}, timeout=20)
    assert r.status_code == 200, r.text
    assert r.json()["user"]["mobile"] == STUDENT["mobile"]

def test_06_admin_login():
    r = requests.post(f"{API}/auth/login", json=ADMIN, timeout=20)
    assert r.status_code == 200, r.text
    j = r.json()
    assert j["user"]["role"] == "super_admin"
    state["admin_token"] = j["access_token"]

def test_07_auth_me():
    r = requests.get(f"{API}/auth/me", headers=_hdr(state["student_token"]), timeout=20)
    assert r.status_code == 200
    assert r.json()["email"] == STUDENT["email"]

def test_08_create_order_mock():
    r = requests.post(f"{API}/payments/create-order",
                      json={"course_id": state["tm_course_id"]},
                      headers=_hdr(state["student_token"]), timeout=20)
    assert r.status_code == 200, r.text
    j = r.json()
    assert j["mock_mode"] is True
    assert j["amount"] == 999
    state["order_id"] = j["order_id"]

def test_09_verify_payment_enrolls():
    r = requests.post(f"{API}/payments/verify",
                      json={"order_id": state["order_id"]},
                      headers=_hdr(state["student_token"]), timeout=20)
    assert r.status_code == 200, r.text
    assert r.json()["ok"] is True
    # check enrollment
    e = requests.get(f"{API}/me/enrollments", headers=_hdr(state["student_token"]), timeout=20)
    assert e.status_code == 200
    enrolls = e.json()
    assert any(c["id"] == state["tm_course_id"] for c in enrolls)
    assert enrolls[0]["progress_percent"] == 0

def test_10_my_course_lock_unlock():
    r = requests.get(f"{API}/me/courses/{state['tm_course_id']}", headers=_hdr(state["student_token"]), timeout=20)
    assert r.status_code == 200
    lessons = r.json()["lessons"]
    assert lessons[0]["unlocked"] is True
    assert lessons[1]["unlocked"] is False

def test_11_progress_unlocks_next():
    first = state["tm_lessons"][0]
    r = requests.post(f"{API}/me/progress",
                      json={"lesson_id": first["id"], "watch_percent": 85},
                      headers=_hdr(state["student_token"]), timeout=20)
    assert r.status_code == 200
    assert r.json()["completed"] is True
    r2 = requests.get(f"{API}/me/courses/{state['tm_course_id']}", headers=_hdr(state["student_token"]), timeout=20)
    lessons = r2.json()["lessons"]
    assert lessons[1]["unlocked"] is True

def test_12_complete_all_and_certificate():
    for l in state["tm_lessons"]:
        rr = requests.post(f"{API}/me/progress",
                           json={"lesson_id": l["id"], "watch_percent": 100},
                           headers=_hdr(state["student_token"]), timeout=20)
        assert rr.status_code == 200
    c = requests.get(f"{API}/me/certificates", headers=_hdr(state["student_token"]), timeout=20)
    assert c.status_code == 200
    certs = c.json()
    assert len(certs) >= 1
    state["cert_id"] = certs[0]["cert_id"]

def test_13_verify_cert_public():
    r = requests.get(f"{API}/certificates/verify/{state['cert_id']}", timeout=20)
    assert r.status_code == 200
    assert r.json()["cert_id"] == state["cert_id"]

def test_14_download_cert_pdf():
    r = requests.get(f"{API}/certificates/{state['cert_id']}/download",
                     headers=_hdr(state["student_token"]), timeout=20)
    assert r.status_code == 200
    assert r.headers["content-type"] == "application/pdf"
    assert r.content[:4] == b"%PDF"

def test_15_admin_stats_and_lists():
    h = _hdr(state["admin_token"])
    for path in ["/admin/stats", "/admin/students", "/admin/payments",
                 "/admin/certificates", "/admin/coupons", "/admin/announcements",
                 "/admin/reports/revenue"]:
        r = requests.get(f"{API}{path}", headers=h, timeout=20)
        assert r.status_code == 200, f"{path} -> {r.status_code} {r.text[:200]}"

def test_16_admin_create_course_and_lesson():
    h = _hdr(state["admin_token"])
    slug = f"test-course-{SUFFIX}"
    r = requests.post(f"{API}/admin/courses",
                      json={"title": "Test Course", "slug": slug, "description": "desc", "price": 499},
                      headers=h, timeout=20)
    assert r.status_code == 200, r.text
    cid = r.json()["id"]
    state["new_course"] = cid
    r2 = requests.post(f"{API}/admin/courses/{cid}/lessons",
                       json={"title": "L1", "video_url": "https://youtu.be/x", "duration_sec": 60, "order": 1},
                       headers=h, timeout=20)
    assert r2.status_code == 200
    lid = r2.json()["id"]
    r3 = requests.put(f"{API}/admin/lessons/{lid}",
                      json={"title": "L1 Updated", "video_url": "https://youtu.be/y", "duration_sec": 120, "order": 1},
                      headers=h, timeout=20)
    assert r3.status_code == 200
    assert r3.json()["title"] == "L1 Updated"

def test_17_coupon_create_and_validate():
    h = _hdr(state["admin_token"])
    code = f"TEST{SUFFIX.upper()}"
    r = requests.post(f"{API}/admin/coupons",
                      json={"code": code, "discount_percent": 20, "active": True, "max_uses": 0},
                      headers=h, timeout=20)
    assert r.status_code == 200, r.text
    v = requests.post(f"{API}/coupons/validate",
                      json={"code": code, "course_id": state["tm_course_id"]},
                      headers=_hdr(state["student_token"]), timeout=20)
    assert v.status_code == 200
    j = v.json()
    assert j["discount_percent"] == 20
    assert j["final_amount"] == 999 - int(999 * 20 / 100)

def test_18_announcement_global_visible():
    h = _hdr(state["admin_token"])
    r = requests.post(f"{API}/admin/announcements",
                      json={"title": f"Hello {SUFFIX}", "message": "Welcome", "course_id": None},
                      headers=h, timeout=20)
    assert r.status_code == 200
    m = requests.get(f"{API}/me/announcements", headers=_hdr(state["student_token"]), timeout=20)
    assert m.status_code == 200
    titles = [a["title"] for a in m.json()]
    assert any(SUFFIX in t for t in titles)

def test_19_root_public_endpoint():
    r = requests.get(f"{API}/", timeout=20)
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
