# MYKEC — Kuppam Engineering College ERP & Student Management Portal

**Tagline:** One Campus. One Platform.  
**Institution:** Kuppam Engineering College (KEC), Kuppam, Andhra Pradesh, India

MYKEC is a modern, responsive, role-based College ERP and Student Management Portal built with **Next.js App Router, React 19, TypeScript, Tailwind CSS v4, Prisma ORM, Recharts, Lucide Icons, and Zod**.

> **Demo Environment Notice:** All seeded student profiles, attendance records, marks, fee transactions, placement drives, and notices are **synthetic demonstration data**. No real institutional or personal records are included.

---

## Quick Start (Windows PowerShell)

```powershell
# 1. Install dependencies
npm install

# 2. Generate Prisma client, push schema, and seed all 12 roles
npm run db:generate
npm run db:push
npm run db:seed

# 3. Start the development server
npm run dev
```

Open **http://localhost:3000** — you will be redirected to `/login`.

### Production Build

```powershell
npm run typecheck
npm run build
npm run start
```

---

## Demo Accounts (All 12 Roles)

**Default Password for all accounts:** `Password@123`

| Role | Login ID | Dashboard Route |
| --- | --- | --- |
| Student | `24KE1A0501` | `/` |
| Faculty | `FAC101` | `/faculty` |
| Mentor / Proctor | `MEN201` | `/faculty` |
| Head of Department (CSE) | `HOD001` | `/admin` |
| Principal | `PRI001` | `/admin` |
| System Administrator | `ADM001` | `/admin` |
| Parent / Guardian (Ward: `24KE1A0501`) | `PAR501` | `/parent` |
| Examination Controller | `EXM001` | `/examinations` |
| Accounts Department | `ACC001` | `/finance` |
| Hostel Warden | `WRD001` | `/hostel` |
| Librarian | `LIB001` | `/library` |
| Placement Officer | `PLC001` | `/placements` |

---

## Key Features

- **Student Dashboard:** KPIs (Attendance, CGPA, Pending Assignments, INR Fees), Today's Timetable (next class highlight), 8 Quick Actions, Recharts Attendance & SGPA charts, Action Plan modal, 5-tab Spotlight Announcements, Mentor Messages, Registered Courses, Upcoming Assignments, Events, Feedback Tracker, and Widget Customizer.
- **Academics:** Attendance + **Smart Attendance Calculator** + Discrepancy requests, Weekly/Daily Timetable + `.ics` Export + Print/PDF, Digital Assignments Upload, Consolidated Course Page, Curriculum & R23 Regulations, Course Registration & Wishlist, Academic Calendar, Projects & Internships, Faculty/HOD Directory, Mentor Messaging.
- **Examinations:** Exam Schedule & Seating, Hall Ticket Print, Internal/External Weighted Marks, Grade History, SGPA/CGPA Charts, **What-if CGPA Predictor**, Arrear/Supplementary/Make-up Registration, Revaluation & Script Viewing, Exam Rules.
- **Finance:** INR Fee Ledger, **Server-Verified Sandbox Payment Gateway** (HMAC signature verification), Campus Wallet Top-up, Payment Receipts CSV/Print, Refund Requests.
- **Student Services & Admissions:** Bonafide (18+ purposes), Transcripts, NOC, Transport Routes, Achievements, Admission Document Verification, Centralized Approval Tracking, **Digital Student ID Card**.
- **Hostel & Mess:** Room Details, Multi-stage Leave Workflow (`Student → Mentor → Warden`) with **Verifiable Scannable QR Gate Pass** (expiry & revocation), Weekly Mess Menu, Complaints.
- **Events, Clubs, IR, Feedback, Placements & Library:** Event Discovery/Registration/Proposals, Club Enrollment, Admin-toggleable International Relations, **Anonymous Feedback** (identity stripped server-side), Placement Drives & Eligibility Checker, OPAC Library Catalog/Reservations/Renewals/Recommendations.
- **KEC AI Assistant:** Strictly DB-grounded Q&A assistant answering next class, attendance %, classes needed to hit 75%, next exam, pending assignments, fee balance, CGPA, and hostel leave pass status.
- **UX & Accessibility:** `Ctrl+K` Global Command Search, Pinned Sidebar Favorites, Dark/Light Theme, **English / Telugu (`తెలుగు`) toggle**, Mobile Bottom Navigation, PWA Manifest.

---

## Switching from SQLite (Dev) to PostgreSQL (Production)

1. Update `provider = "postgresql"` in `prisma/schema.prisma` (see `prisma/schema.postgresql.prisma`).
2. Set `DATABASE_URL="postgresql://user:pass@host:5432/mykec?schema=public"` in `.env`.
3. Run:
   ```powershell
   npx prisma migrate dev --name init
   npm run db:seed
   ```

---

## API Overview

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` | POST, GET, PATCH | Signed HttpOnly JWT auth, login history, language & password |
| `/api/dashboard` | GET | Role-scoped dashboard KPIs & 8 widgets |
| `/api/academics` | GET, POST | Attendance, timetable, assignments, courses, registration, projects, mentor |
| `/api/examinations` | GET, POST | Schedule, marks, grade history, SGPA, arrear & revaluation |
| `/api/finance` | GET, POST | Fee ledger, HMAC-verified sandbox payment, wallet, refunds |
| `/api/services` | GET, POST, PATCH | Service requests, bonafide, documents, transport, achievements |
| `/api/hostel` | GET, POST, PATCH | Leave approvals, QR tokens, mess menu, complaints |
| `/api/events` | GET, POST | Events, clubs, proposals |
| `/api/library` | GET, POST | Catalog, loans, renewals, book recommendations |
| `/api/placements` | GET, POST | Drives, eligibility checks, applications |
| `/api/feedback` | GET, POST | Anonymous-safe feedback collection |
| `/api/international` | GET, POST | Toggleable international exchange & credit transfers |
| `/api/faculty` | GET, POST | Batch attendance marking, assignments, evaluation, notices |
| `/api/admin` | GET, POST, PATCH | Analytics, users, system settings, audit logs |
| `/api/assistant` | POST | DB-grounded KEC AI Assistant |
| `/api/notifications` | GET, PATCH | Unified notification centre |
| `/api/preferences` | GET, PATCH | Pinned & recent routes, widget preferences |

## Sample CSV Datasets

- `public/samples/students_sample.csv`
- `public/samples/courses_sample.csv`

## Security Notes

- Every API route validates authentication & role permissions server-side (`requireApiAuth`).
- Student/Parent routes strictly scope queries by the authenticated user's linked `StudentProfile` ID to prevent IDOR.
- Passwords are hashed with `bcryptjs`; sessions use signed HttpOnly `SameSite=Lax` JWT cookies (`jose`).
- Anonymous feedback stores `studentId: null` server-side so identity can never be queried back.
- Before public internet deployment, upgrade `next` to the latest patched release in your branch and configure a strong random `AUTH_SECRET`, HTTPS, and PostgreSQL + S3 private object storage.
