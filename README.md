# 🎓 MYKEC - Kuppam Engineering College ERP

<div align="center">
  <img src="public/kec-logo.png" alt="Kuppam Engineering College Logo" width="180" />

  <br /><br />

  *One Campus. One Platform. Unified digital campus portal for Students, Faculty & Parents.*

  <br />

  [![GitHub Repo](https://img.shields.io/badge/GITHUB-REPO-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/rohan-ph/nexith)
  [![Next.js Portal](https://img.shields.io/badge/NEXT.JS_15-APP_ROUTER-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://github.com/rohan-ph/nexith)
  [![Prisma ORM](https://img.shields.io/badge/PRISMA-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://github.com/rohan-ph/nexith)
  [![Three Portals](https://img.shields.io/badge/PORTALS-STUDENT_%7C_FACULTY_%7C_PARENT-D4A843?style=for-the-badge&labelColor=102A56)](https://github.com/rohan-ph/nexith)

  <br />

  [📂 Explore Repository](https://github.com/rohan-ph/nexith) · [🚀 Quick Start](#-quick-start-windows-powershell) · [🔐 Demo Accounts](#-demo-credentials)
</div>

---

## 🚀 Stack

![Next.js](https://img.shields.io/badge/NEXT.JS-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/REACT_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/TAILWIND_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![TypeScript](https://img.shields.io/badge/TYPESCRIPT-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/PRISMA-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLITE_DEV-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/POSTGRESQL_PROD-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Zod](https://img.shields.io/badge/ZOD-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

---

## 🧩 Core Features

### 🎓 Student Portal (`/`)
- **Personalized Dashboard:** Clean KPI overview for overall attendance, CGPA, pending assignments, and outstanding fees alongside today’s timetable (with next-class highlight), Recharts analytics, and tabbed notices/mentor messages.
- **Smart Attendance Calculator:** Subject-wise tracking with expandable date history, configurable minimum threshold (75%), discrepancy reporting, and predictive calculator showing how many classes to attend or can safely miss.
- **Timetable, Courses & Assignments:** Weekly grid and mobile daily timeline with `.ics` calendar export and print/PDF support, consolidated course materials/question bank, curriculum & R23 regulations, course registration/wishlist, and digital assignment upload tracking.
- **Exams, Finance & Digital ID:** Examination schedules, seating, weighted marks, grade history, SGPA/CGPA charts, what-if CGPA predictor, server-verified HMAC sandbox fee payments with wallet/receipts, centralized service requests (bonafide, transcripts, NOC), and printable Digital Student ID.
- **Hostel QR Pass & Campus Life:** Multi-stage leave workflow (`Student → Mentor → Warden`) generating verifiable scannable QR gate passes with expiry and revocation, weekly mess menu, maintenance complaints, events & clubs, library OPAC/renewals, anonymous feedback, and a DB-grounded KEC AI Assistant.

### 👨‍🏫 Faculty Portal (`/faculty`)
- **Fast Attendance Marking:** Dedicated batch attendance screen with course/date/slot selectors, `All Present` / `All Absent` quick actions, student search, and `PRESENT` / `ABSENT` / `OD` toggles persisting directly to student and parent views.
- **Assignments & Grading:** Publish new assignment questions with instructions, due dates, and max marks; evaluate submitted files with marks and written feedback synced live to Student and Parent portals.
- **Course Materials & Exam Marks Entry:** Upload unit-wise lecture notes, slides, video links, syllabus, and question papers; enter internal (`0–40`) and external (`0–60`) exam marks with automatic grade calculation and live CGPA recomputation.
- **Roster, Notices & Approvals:** Searchable student roster with low-attendance highlights and CSV export, campus announcement publishing, attendance discrepancy resolution, and hostel leave approval with automatic QR pass generation.

### 👨‍👩‍👧 Parent Portal (`/parent`)
- **Dedicated Multi-Page Layout:** Eight separate pages (`Dashboard`, `Attendance Report`, `Results & Grades`, `Assignments`, `Class Timetable`, `Fees & Payments`, `Hostel & Leave Log`, `Mentor & Notices`) — no cramped single-page anchor scrolling.
- **Complete Real-Time Visibility:** Linked exclusively to their authorized ward (`24KE1A0501`) with live attendance charts and date history, SGPA progression, complete marks/grade tables with CSV export, assignment scores & faculty remarks, weekly timetable, fee ledger & verified receipts, hostel room/leave history, and direct mentor contact info.

### 🛡️ Security, Localization & Smart UX
- **Role-Isolated Access Control:** Strictly 3 focused portals (`STUDENT`, `FACULTY`, `PARENT`) enforced server-side on every route handler with `bcryptjs` password hashing, signed HttpOnly JWT cookies (`jose`), login history, rate limiting, and audit logs.
- **Full-App English ↔ Telugu (`తెలుగు`) Toggle:** Instant bidirectional translation across the entire interface (sidebars, top bar, headings, KPI cards, tables, buttons, and status badges) via a custom dictionary + lossless `WeakMap` DOM sync.
- **Anonymous Feedback Privacy:** When submitted anonymously, `studentId` is stored as `null` server-side so student identity can never be queried or exposed.
- **Modern Responsive Shell:** Light & dark themes, collapsible role-specific sidebar, `Ctrl + K` global command search, skeleton loaders, printable views, mobile bottom navigation, and PWA manifest support.

---

## 🔐 Demo Credentials

> All seeded accounts use **synthetic demonstration data**. No real institutional or student records are included.

**Default Password (all 3 portals):** `Password@123`

| Portal | Login ID | Name | Landing Route |
| --- | --- | --- | --- |
| **Student** | `24KE1A0501` | Aarav Reddy (B.Tech CSE, Sem V) | `/` |
| **Faculty** | `FAC101` | Dr. Lakshmi Narayana (Professor & Mentor) | `/faculty` |
| **Parent** | `PAR501` | Mohan Reddy *(linked ward: `24KE1A0501`)* | `/parent` |

*(Additional student accounts for multi-student testing: `24KE1A0502`, `24KE1A0503` — same password.)*

---

## ⚡ Quick Start (Windows PowerShell)

```powershell
# 1. Install dependencies
npm install

# 2. Generate Prisma client, push schema, and seed demo data
npm run db:generate
npm run db:push
npm run db:seed

# 3. Start development server
npm run dev
```

Open **http://localhost:3000** to sign in.

### Production Build

```powershell
npm run typecheck
npm run build
npm run start
```

---

## 📡 API Overview

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` | `POST`, `GET`, `PATCH` | Signed HttpOnly JWT auth, login history, language & password updates |
| `/api/dashboard` | `GET` | Student dashboard KPIs, timetable, charts, deadlines & notices |
| `/api/academics` | `GET`, `POST` | Attendance, timetable, assignments, courses, registration, projects & mentor |
| `/api/examinations` | `GET`, `POST` | Exam schedules, marks, grade history, SGPA, arrear & revaluation |
| `/api/finance` | `GET`, `POST` | INR fee ledger, HMAC-verified sandbox payments, wallet & refunds |
| `/api/services` | `GET`, `POST`, `PATCH` | Bonafide/transcript/NOC requests, documents, transport & achievements |
| `/api/hostel` | `GET`, `POST`, `PATCH` | Leave workflow, QR pass tokens, mess menu & complaints |
| `/api/faculty` | `GET`, `POST` | Batch attendance, assignment creation/grading, materials, marks & approvals |
| `/api/parent` | `GET` | Complete authorized read-only ward data across all 8 Parent pages |
| `/api/events`, `/api/library`, `/api/feedback` | `GET`, `POST` | Events & clubs, library OPAC/renewals, anonymous-safe feedback |
| `/api/assistant`, `/api/notifications`, `/api/preferences` | `GET`, `POST`, `PATCH` | DB-grounded AI assistant, notification centre & user preferences |

---

## 🐘 Production PostgreSQL Setup

Development defaults to zero-config SQLite (`prisma/dev.db`). To deploy on PostgreSQL:

1. Switch `provider = "postgresql"` in `prisma/schema.prisma` (see `prisma/schema.postgresql.prisma`).
2. Set `DATABASE_URL="postgresql://user:pass@host:5432/mykec?schema=public"` in `.env`.
3. Set a strong random `AUTH_SECRET` and configure S3-compatible private object storage (see `.env.example`).
4. Run `npx prisma migrate dev --name init && npm run db:seed`.

*(Note: Before public internet deployment, upgrade `next` to the latest patched 15.x release.)*
