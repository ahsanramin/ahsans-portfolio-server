<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=220&color=0:07182E,45:065F46,100:B8860B&text=Portfolio%20Server&fontSize=42&fontColor=FFFFFF&animation=fadeIn&fontAlignY=38&desc=Express%20%2B%20TypeScript%20%2B%20MongoDB%20%2B%20Better%20Auth&descSize=19&descAlignY=58" alt="Portfolio Server" width="100%" />

<br />

<img src="https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
<img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
<img src="https://img.shields.io/badge/Better_Auth-Google_%2B_Email-0B7A55?style=for-the-badge" alt="Better Auth" />

</div>

## ✨ Overview

The **server** for Ahsan Labib Ramin's premium portfolio — companion to the **[portfolio](https://github.com/ahsanramin/ahsans-portfolio)** client (Next.js + Tailwind CSS v4). It provides authentication, role-based content APIs, a contact-message inbox and optional SMTP email notifications.

## 🚀 Features

- **Better Auth** — email/password **and Google sign-in**, httpOnly session cookies
- **Role-based access** enforced server-side: **admin** (full CRUD + users + settings), **editor** (create/edit), **member** (read-only)
- `ADMIN_EMAIL` always gets the **admin** role — including via Google sign-in; other Google users default to **member**
- **Content CRUD** for projects, skills, services, testimonials, blog posts and experience/certification
- **Messages inbox** — contact-form submissions, read/unread, delete
- **Image upload** — `POST /api/upload` (admin/editor, JPEG/PNG/WebP/GIF up to 5 MB) uploads to ImgBB when `IMGBB_API_KEY` is set; without it the API returns a clear error and image URLs can be pasted instead
- **Optional SMTP notification** — new contact messages emailed via Nodemailer when SMTP env vars are set; skipped gracefully otherwise (message still saved)
- **Users management** (admin): create users, change roles, delete
- **Profile/settings** API powering the public site
- **Seeded content** on first run (projects, skills, services, blog, experience, profile)
- Runs **without MongoDB** locally using an in-memory store (not durable — set `MONGODB_URI` in production)

## 🔐 Roles

| Role | Permissions |
|---|---|
| **Admin** | Create, edit, **delete** all content; manage users/roles; edit settings; delete messages |
| **Editor** | Create & edit content; mark messages read — no delete, no users/settings |
| **Member** | Read-only dashboard & messages |

## ⚙️ Environment Variables

Copy `.env.example` to `.env`. **Never commit real secrets.**

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
# Production: CLIENT_URL=https://ahsans-portfolio-black.vercel.app
# Production: BETTER_AUTH_URL=https://ahsans-portfolio-black.vercel.app
# Live server: https://ahsans-portfolio-server.vercel.app
BETTER_AUTH_SECRET=dev-only-change-this-secret-before-production
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MONGODB_URI=
ADMIN_NAME=Ahsan Labib Ramin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!
# Optional SMTP contact-email notification
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
# Image uploads from the dashboard (free key from https://api.imgbb.com)
IMGBB_API_KEY=
CONTACT_RECEIVER_EMAIL=
```

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `NODE_ENV` | `development` / `production` |
| `CLIENT_URL` | Portfolio client URL (CORS + trusted origin) |
| `BETTER_AUTH_URL` | Public URL where `/api/auth` is reachable. With the client proxy setup, use the **client** URL in production so cookies stay first-party |
| `BETTER_AUTH_SECRET` | Long random secret — **change in production** |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials. Redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google` |
| `MONGODB_URI` | MongoDB Atlas connection string (required for production persistence) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seed admin created on first run — **change the password before production** |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Optional SMTP server for contact notifications |
| `CONTACT_RECEIVER_EMAIL` | Inbox that receives contact-form notification emails |

> ⚠️ The default seed password in `.env.example` is for local development only. Always set a strong `ADMIN_PASSWORD` and `BETTER_AUTH_SECRET` in production.

## 🏃 Run Locally

```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:5000 (tsx watch)
npm run typecheck  # TypeScript strict check
npm run build      # compile to dist/
npm run start      # node dist/index.js
```

## 📡 API

| Method | Route | Access | Description |
|---|---|---|---|
| `ALL` | `/api/auth/*` | Public | Better Auth (sign-in email/Google, sign-out, session) |
| `GET` | `/api/health` | Public | Health + database mode |
| `GET` | `/api/settings` | Public | Profile/site settings |
| `PUT` | `/api/settings` | Admin | Update settings |
| `GET` | `/api/content/:collection` | Public | List projects/skills/services/testimonials/posts/experience |
| `POST` | `/api/content/:collection` | Admin, Editor | Create item |
| `PUT` | `/api/content/:collection` | Admin, Editor | Update item |
| `DELETE` | `/api/content/:collection` | Admin | Delete item |
| `POST` | `/api/upload` | Admin, Editor | Upload image to ImgBB (needs `IMGBB_API_KEY`) |
| `POST` | `/api/messages` | Public | Submit contact message (+ optional SMTP email) |
| `GET` | `/api/messages` | Admin, Editor, Member | List messages |
| `PATCH` | `/api/messages` | Admin, Editor | Mark read/unread |
| `DELETE` | `/api/messages` | Admin | Delete message |
| `GET/POST/PUT/DELETE` | `/api/users` | Admin | User & role management |
| `GET` | `/api/dashboard` | Admin, Editor, Member | Dashboard aggregate (stats + content) |

Responses use `{ success: true, data }` / `{ success: false, message }`.

## ☁️ Deployment

Deploy anywhere Node runs (Vercel serverless export included, Render, Railway, VPS…). In production set:

- `MONGODB_URI` (Atlas), strong `BETTER_AUTH_SECRET`, strong `ADMIN_PASSWORD`
- `CLIENT_URL` = client URL, `BETTER_AUTH_URL` = **client** URL (first-party cookies through the client proxy)
- Google OAuth redirect URI: `{CLIENT_URL}/api/auth/callback/google`
- Optional SMTP vars for contact-email notifications

## 📁 Structure

```
src/
  index.ts   # Express app, routes, role middleware
  auth.ts    # Better Auth config (Google + email, roles, seed admin)
  store.ts   # MongoDB / in-memory content store
  seed.ts    # seeded portfolio content
  mail.ts    # optional SMTP contact notification
```

---

<div align="center">
<b>Crafted by Ahsan Labib Ramin</b> · Full-Stack Web Developer · Netrokona, Bangladesh<br/>
<a href="mailto:ahsanramin25@gmail.com">Email</a> ·
<a href="https://github.com/ahsanramin">GitHub</a> ·
<a href="https://www.linkedin.com/in/ahsan-labib-ramin/">LinkedIn</a>
</div>
