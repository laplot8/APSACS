# Production Deployment & Architecture Guide

This project is configured as a high-performance, full-stack educational web application for **APS&C Garrison Academy Kharian**. It can be deployed to modern serverless infrastructure (such as **Vercel**) or conventional containerized/VPS environments (such as Railway, Render, Ubuntu VPS, or AWS EC2).

---

## 1. Architecture Overview

- **Frontend**: React 18, Vite, Tailwind CSS, Radix UI primitives, Lucide icons, TanStack React Query.
- **Backend API**: Node.js, Express, TypeScript, Prisma ORM, JWT authentication, Argon2/Bcrypt password hashing, rate limiting, and security headers.
- **Media Storage**: Cloudinary integration for all dynamic media (sliders, faculty photos, news images, gallery photos/videos, admission documents) with secure signed direct uploads and graceful local disk fallback.
- **Database**: PostgreSQL with Prisma schema migrations. For serverless hosting (e.g. Vercel), external hosted PostgreSQL (Supabase, Neon, AWS RDS, or Railway) is used.
- **Compliance & Privacy**: Category-based Cookie Consent system (Essential, Preferences, Analytics) with persistent local storage and footer controls.

---

## 2. Deploying to Vercel (Recommended)

### Step 1: Push Repository to GitHub
Ensure the codebase is committed to a GitHub repository (`main` or `master` branch).

### Step 2: Set Up Hosted PostgreSQL
Serverless runtimes require an internet-accessible PostgreSQL instance. You can create a free database on:
- [Supabase](https://supabase.com/)
- [Neon](https://neon.tech/)
- [Railway](https://railway.app/)
- [AWS RDS](https://aws.amazon.com/rds/)

Copy the connection string (e.g., `postgresql://user:password@ep-host.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1`).

### Step 3: Run Prisma Migrations on Production Database
From your local terminal or CI/CD runner:
```bash
cd backend
DATABASE_URL="your-production-database-url" npx prisma migrate deploy
```

### Step 4: Import Project into Vercel
1. Log in to [Vercel](https://vercel.com/) and click **Add New Project**.
2. Select your GitHub repository.
3. Keep default settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### Step 5: Configure Vercel Environment Variables
Add the following environment variables in **Project Settings → Environment Variables**:

| Variable | Scope | Description | Example |
|---|---|---|---|
| `VITE_SITE_URL` | Production/Preview | Public domain without trailing slash | `https://aps-kharian.edu.pk` |
| `VITE_API_URL` | Production/Preview | API path or origin | `/api/v1` or `https://aps-kharian.edu.pk/api/v1` |
| `DATABASE_URL` | Production/Preview | Production PostgreSQL URI | `postgresql://user:pass@host:5432/db` |
| `JWT_SECRET` | Production/Preview | 32+ char cryptographically secure random string | *Random 32+ hex* |
| `JWT_REFRESH_SECRET` | Production/Preview | 32+ char DIFFERENT random string | *Random 32+ hex* |
| `NODE_ENV` | Production/Preview | Environment mode | `production` |
| `CLOUDINARY_CLOUD_NAME` | Production/Preview | Cloudinary Cloud Name | `aps-gak` |
| `CLOUDINARY_API_KEY` | Production/Preview | Cloudinary API Key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Production/Preview | Cloudinary API Secret | `abcdefghijklmnopqrstuv` |
| `CLOUDINARY_FOLDER` | Production/Preview | Asset folder prefix | `apsacs` |

### Step 6: Deploy
Click **Deploy**. Vercel will build the frontend and serve API routes automatically via `vercel.json` rewrites and `api/index.ts`.

---

## 2.1 Deploying Backend API to Render (Dedicated Web Service)

For high-concurrency environments requiring a persistent Node.js runtime instead of serverless functions:

1. Log in to [Render](https://render.com/) and click **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   - **Name**: `aps-community-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `node dist/server.js`
   - **Health Check Path**: `/health`
4. Add Environment Variables in the Render Dashboard:
   - `NODE_ENV`: `production`
   - `PORT`: `10000` (assigned automatically by Render or default)
   - `API_PREFIX`: `/api/v1`
   - `DATABASE_URL`: `your_neon_postgresql_pooled_connection_string`
   - `DIRECT_URL`: `your_neon_postgresql_direct_connection_string`
   - `JWT_SECRET`: *32+ character random secret*
   - `JWT_REFRESH_SECRET`: *32+ character different random secret*
   - `FRONTEND_URLS`: `https://your-frontend.vercel.app`
   - `CLOUDINARY_CLOUD_NAME`: `your_cloud_name`
   - `CLOUDINARY_API_KEY`: `your_api_key`
   - `CLOUDINARY_API_SECRET`: `your_api_secret`
   - `CLOUDINARY_FOLDER`: `apsacs`
5. Click **Create Web Service**.
6. Update your frontend environment on Vercel: set `VITE_API_URL` to `https://aps-community-backend.onrender.com/api/v1`.

---

## 3. Cloudinary Setup (Dynamic Images & Videos)

1. Sign up for a free account at [Cloudinary](https://cloudinary.com/).
2. In the Cloudinary Dashboard, locate:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Configure these keys in your deployment environment variables or `backend/.env`.
4. When configured:
   - Uploading a slider, teacher photo, gallery image/video, or admission form will upload directly to Cloudinary using signed authentication.
   - Deleted assets will be cleanly removed from Cloudinary storage.
5. If Cloudinary credentials are not set, the application automatically uses local storage / data URLs so development and testing continue uninterrupted.

---

## 4. Local Development & Verification

### Running the Full Stack Locally:
1. Terminal 1: Embedded PostgreSQL database:
   ```bash
   node scripts/start-embedded-db.mjs
   ```
2. Terminal 2: Backend API server:
   ```bash
   cd backend
   npm run dev
   ```
3. Terminal 3: Frontend Vite development server:
   ```bash
   npm run dev
   ```

### Quality Assurance & Audit Suite:
Run before every commit or release:
```bash
# Frontend
npm run typecheck
npm test
npm run seo:audit
node scripts/static-production-audit.mjs
npm run build

# Backend
cd backend
npm run typecheck
node scripts/production-check.mjs
npm run build
```

---

## 5. Continuous Integration (CI/CD)

A complete GitHub Actions workflow is provided in `.github/workflows/ci.yml`. On every pull request and push to `main`, the workflow executes:
1. Node.js 20 installation & dependency resolution
2. Prisma client generation
3. Frontend & backend TypeScript typechecking (`npm run typecheck`)
4. Frontend unit tests (`npm test`)
5. SEO production audit (`npm run seo:audit`)
6. Static production verification (`node scripts/static-production-audit.mjs`)
7. Backend production checks (`node scripts/production-check.mjs`)
8. Production builds for both frontend (`dist/`) and backend (`dist/`)

---

## 6. Footer Attribution Requirements

The school website footer includes mandatory branding attribution. Do not alter the destination URL or link attributes:

```text
Destination: https://hantalyze.com/?utm_source=aps_kharian&utm_medium=footer&utm_campaign=website_credit&utm_content=hantalyze_attribution
Required Attributes: target="_blank" rel="noopener" (do NOT add noreferrer)
```

---

## 7. Production Security Hardening & Best Practices

1. **Database Least-Privilege & Connection Pooling**:
   - In serverless hosting (Vercel), connect using a pooled database URI (e.g. Supabase connection pooler or PgBouncer on port 6543) with `connection_limit=1`.
   - Ensure the database user account only has privileges on the `apsacs` schema.
   - Run migrations (`npx prisma migrate deploy`) during deployment builds or via CI/CD, not at application runtime.

2. **Secret Management & Cryptographic Hygiene**:
   - Never commit `.env` files into source control. All `.env*` files are ignored in `.gitignore`.
   - Generate high-entropy secrets for `JWT_SECRET` and `JWT_REFRESH_SECRET` using `openssl rand -hex 32` or Node.js `crypto.randomBytes(32).toString('hex')`.
   - The access secret and refresh secret **must be distinct** and at least 32 characters long.

3. **Content Security Policy & Security Headers**:
   - Vercel headers in `vercel.json` enforce HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and strict Referrer Policy.
   - Backend Express routes serve a tailored Content Security Policy (CSP) via Helmet, allowing assets from Cloudinary, Google Fonts, and YouTube while blocking unauthorized script execution and object embeds.

4. **Media Upload Restrictions**:
   - Cloudinary upload signing (`/api/v1/media/sign-upload`) and direct upload endpoints are strictly restricted to verified staff (`isTeacherOrAbove`).
   - Deletion of media assets is restricted to system administrators (`isAdmin`).
   - All upload destinations are bound to an explicit folder allowlist (`sliders`, `gallery`, `news`, `teachers`, `admissions`, `posts`, `branding`).

5. **Continuous Security Auditing**:
   - GitHub Actions CI verifies zero type errors, static production criteria (60/60 checks), and backend integrity (15/15 checks) on every push.
   - Dependabot is configured in `.github/dependabot.yml` to automatically submit pull requests for dependency and supply-chain vulnerability updates.

