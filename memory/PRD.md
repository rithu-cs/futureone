# FutureOne LMS — PRD

## Original Problem Statement
Build a complete production-ready LMS called "FutureOne" with tagline "Do for Future".
- Public website (Home, Courses, About, Contact, WhatsApp float, footer)
- Auth (Email/Password + Mobile login + Register)
- 3 courses: Trading Mastery, Digital Marketing Mastery, AI Full Stack Development — all ₹999
- Razorpay payment integration (₹999 INR)
- Student dashboard (My Courses, Progress, Certificates, Payments, Profile, Announcements)
- Course player with 80% watch rule to unlock next lesson
- Auto-generated PDF certificates with verification page
- Admin panel (Super Admin / Staff Admin / Trainer) with full CRUD on courses, lessons, students, payments, coupons, announcements, reports
- Dark + Light mode, mobile responsive

## Architecture
- **Backend**: FastAPI single-file (`/app/backend/server.py`) under `/api` prefix. MongoDB via Motor. JWT bearer auth + httpOnly cookies. ReportLab for PDF certificates. Razorpay SDK (mock mode for now). Resend for emails (no API key set yet).
- **Frontend**: React 19 + React Router 7. Tailwind + Shadcn UI. Sonner for toasts. Lucide-react icons. Dark-mode-first design (Outfit + Manrope fonts, deep blue palette).
- **DB**: MongoDB `futureone_lms`. Collections: users, courses, lessons, enrollments, progress, payments, certificates, coupons, announcements.

## User Personas
1. **Student** — registers, browses courses, pays, learns, earns certificate.
2. **Super Admin** (rithucs10@gmail.com) — full control.
3. **Staff Admin** — manages courses, students, coupons, announcements.
4. **Trainer** — uploads videos/PDFs, manages assigned courses, views student progress.

## What's Implemented (Feb 2026, v1)
- Public site: Home (hero, intro, featured courses, testimonials, contact CTA, WhatsApp FAB, footer), Courses catalog (search), Course Detail (curriculum, pricing, coupons, buy now), About, Contact, Verify Certificate.
- Auth: Register, Login by email **or** mobile, JWT (bearer + cookies), `/auth/me`, logout, admin auto-seed on startup.
- Student Dashboard tabs: My Courses (progress bars), Certificates (PDF download), Payments table, Announcements, Profile.
- Course Player: video iframe/native player, lesson sidebar with lock/unlock, 80% watch rule auto-progress, PDF download, "Mark Complete" for YouTube, auto-cert on 100%.
- Payments: Razorpay create-order + verify (signature HMAC) with **PAYMENT_MOCK_MODE=true** that auto-enrolls on verify (no real keys yet).
- Certificates: Auto-generated on full completion, downloadable PDF (ReportLab dark-themed cert with name, course, ID, signature), public verification by ID.
- Admin panel: Stats (students, revenue, certs, enrollments), Courses CRUD + Lessons CRUD, Students table, Payments table, Certificates table, Coupons CRUD, Announcements CRUD (Resend email broadcast if key configured), Revenue report.
- Dark/Light theme toggle, mobile responsive, data-testid attributes on all interactive elements.
- 3 default courses + lessons auto-seeded.

## Backlog (Next Iterations)
### P0
- [ ] Real Razorpay test keys (currently `PAYMENT_MOCK_MODE=true`). User provides keys → flip env to `false`.
- [ ] Resend API key for email broadcasts.

### P1
- [ ] Emergent Google OAuth integration (placeholder endpoint exists at `/api/auth/google`).
- [ ] Trainer-only dedicated panel route with assigned-courses filter.
- [ ] Brute-force lockout on `/auth/login` (5 fails → 15 min).
- [ ] CORS lock-down to explicit frontend origin + `allow_credentials=True` for cookie auth.

### P2
- [ ] Real video file uploads to object storage (currently `/admin/upload` stores locally).
- [ ] Coupon expiry dates + per-user usage limits.
- [ ] Email-based password reset flow.
- [ ] Background queue for email broadcasts (currently sync).
- [ ] Native Android/iOS mobile app (PWA-ready already).

## Deployment Notes
- Backend supervised on `:8001`, frontend on `:3000`, accessed via `REACT_APP_BACKEND_URL`.
- Env vars in `/app/backend/.env` (MONGO_URL, DB_NAME, JWT_SECRET, ADMIN_*, RAZORPAY_*, RESEND_API_KEY, PAYMENT_MOCK_MODE).
- Admin & courses auto-seed on first startup if absent.
