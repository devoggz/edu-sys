# 🎓 EduTrack — School Management System

A full-stack School Management System built with **Next.js 15**, **TypeScript**, **TailwindCSS**, **Prisma ORM**, and **Neon PostgreSQL**. Features role-based dashboards for Admins, Teachers, and Parents/Guardians with PWA support.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- A [Neon PostgreSQL](https://neon.tech) account (free tier works)
- Git

### 1. Clone & Install

```bash
git clone <your-repo>
cd school-management-system
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
AUTH_SECRET="your-secret-key-run-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

**Getting your Neon DATABASE_URL:**
1. Go to [neon.tech](https://neon.tech) and create a free account
2. Create a new project → choose a region close to you
3. Copy the **Connection string** from the dashboard
4. Paste it as `DATABASE_URL` in your `.env`

**Generating AUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 3. Run Migrations & Seed

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Demo Accounts

After seeding, use these credentials (password: `password123`):

| Role       | Email                      | Password      |
|------------|---------------------------|---------------|
| Admin      | admin@schoolms.com        | password123   |
| Teacher    | teacher1@schoolms.com     | password123   |
| Teacher 2  | teacher2@schoolms.com     | password123   |
| Parent     | parent1@example.com       | password123   |
| Parent 2   | parent2@example.com       | password123   |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── auth/login/          # Login page
│   ├── dashboard/
│   │   ├── admin/           # Admin dashboard + sub-pages
│   │   │   ├── page.tsx     # Overview
│   │   │   ├── teachers/    # Manage teachers
│   │   │   ├── students/    # Manage students
│   │   │   ├── classes/     # Manage classes
│   │   │   ├── subjects/    # Manage subjects
│   │   │   ├── calendar/    # School calendar
│   │   │   ├── fees/        # Fee management
│   │   │   └── notifications/
│   │   ├── teacher/         # Teacher dashboard
│   │   │   ├── page.tsx     # Overview + calendar
│   │   │   ├── classes/     # My classes
│   │   │   ├── students/    # My students
│   │   │   ├── homework/    # Assign & track homework
│   │   │   ├── calendar/    # Teaching calendar
│   │   │   └── notifications/
│   │   └── parent/          # Parent dashboard
│   │       ├── page.tsx     # Overview
│   │       ├── children/    # Child profiles
│   │       ├── homework/    # Homework tracker
│   │       ├── performance/ # Academic results
│   │       ├── fees/        # Fee balances
│   │       └── notifications/
│   └── api/
│       ├── auth/            # NextAuth handler
│       ├── admin/stats/     # Admin stats API
│       └── teacher/homework # Homework CRUD API
├── components/
│   ├── shared/              # Sidebar, TopNav, StatCard, EmptyState
│   ├── admin/               # Admin-specific components
│   ├── teacher/             # Teacher calendar, homework list
│   └── parent/              # Parent performance charts
├── lib/
│   ├── prisma.ts            # Prisma client singleton
│   └── utils.ts             # Helpers (cn, formatCurrency, etc.)
├── types/
│   └── next-auth.d.ts       # Session type extensions
├── auth.ts                  # NextAuth configuration
└── middleware.ts            # Route protection
prisma/
├── schema.prisma            # Database schema (15 models)
└── seed.ts                  # Sample data seed
public/
├── manifest.json            # PWA manifest
├── sw.js                    # Service worker
└── register-sw.js           # SW registration
```

---

## 🗄️ Database Schema

### Models
- **User** — base auth model with role
- **Admin** — admin profile linked to User
- **Teacher** — staff with subjects, classes, homework
- **Parent** — guardian linked to students
- **Student** — full profile with class, parent, performance
- **Class** — grade + section with teacher & subjects
- **Subject** — with teacher assignments
- **Homework** — with submissions tracking
- **HomeworkSubmission** — per-student submission records
- **PerformanceMetric** — subject scores per term
- **Fee** — per-student fee records with status
- **CoCurricularActivity** — clubs, sports, achievements
- **CalendarEvent** — school & class events
- **Notification** — multi-recipient notifications
- **UserNotification** — read/unread tracking per user

---

## 📱 PWA Support

EduTrack is installable as a Progressive Web App:

- **manifest.json** — app metadata, icons, theme color
- **sw.js** — network-first service worker with offline fallback
- **Offline support** — cached pages accessible without internet
- **Push notifications** — basic support via service worker

To test PWA install: open in Chrome → address bar → install icon.

---

## 🔐 Role-Based Access Control

| Feature                    | Admin | Teacher | Parent |
|---------------------------|-------|---------|--------|
| Manage Teachers            | ✅    | ❌      | ❌     |
| Manage Students            | ✅    | ❌      | ❌     |
| Manage Classes             | ✅    | ❌      | ❌     |
| View My Classes            | ✅    | ✅      | ❌     |
| Assign Homework            | ❌    | ✅      | ❌     |
| View Child Profile         | ❌    | ❌      | ✅     |
| View Performance           | ✅    | ✅      | ✅     |
| Fee Management             | ✅    | ❌      | 👀     |
| Send Notifications         | ✅    | ✅      | ❌     |
| Global Notifications       | ✅    | ❌      | ❌     |
| School Calendar            | ✅    | ✅      | 👀     |

---

## 🛠️ Tech Stack

| Technology       | Version  | Purpose                        |
|-----------------|----------|-------------------------------|
| Next.js         | 15.0.3   | Full-stack React framework     |
| TypeScript      | 5.x      | Type safety                    |
| TailwindCSS     | 3.4.x    | Utility-first styling          |
| Prisma ORM      | 5.22.x   | Database access layer          |
| Neon PostgreSQL | —        | Serverless PostgreSQL          |
| NextAuth.js     | 5.x beta | Authentication                 |
| Recharts        | 2.13.x   | Data visualization             |
| date-fns        | 4.x      | Date utilities                 |
| Lucide React    | 0.460    | Icons                          |
| bcryptjs        | 2.4.x    | Password hashing               |

---

## 🏗️ Development Commands

```bash
# Start dev server
npm run dev

# Run Prisma Studio (visual DB browser)
npx prisma studio

# Create a new migration
npx prisma migrate dev --name <migration-name>

# Reset database and re-seed
npx prisma migrate reset

# Generate Prisma client after schema changes
npx prisma generate

# Type check
npx tsc --noEmit

# Lint
npm run lint
```

---

## 🌐 Deployment (Vercel + Neon)

1. Push to GitHub
2. Import to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `DATABASE_URL` (Neon connection string)
   - `AUTH_SECRET` (random secret)
   - `NEXTAUTH_URL` (your Vercel URL)
4. Deploy!

> **Note:** For production, use the Neon **pooled connection string** for `DATABASE_URL` and optionally set `DATABASE_URL_UNPOOLED` for Prisma migrations.

---

## 📝 Extending the System

### Add a new role
1. Add role to `Role` enum in `prisma/schema.prisma`
2. Create profile model (e.g., `Bursar`)
3. Add nav config in `src/components/shared/Sidebar.tsx`
4. Create dashboard layout + pages in `src/app/dashboard/<role>/`
5. Update middleware if needed

### Add a new feature (e.g., Timetable)
1. Add model to `prisma/schema.prisma` + migrate
2. Create API route in `src/app/api/`
3. Add page in the relevant dashboard
4. Add nav link in `Sidebar.tsx`

---

## 🤝 Contributing

Pull requests welcome! Please open an issue first for major changes.

---

## 📄 License

MIT — free to use and modify for your school.
