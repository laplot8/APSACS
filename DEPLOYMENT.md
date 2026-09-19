# Production Deployment & Architecture Guide

This guide documents the official production deployment configuration for **Army Public School & College (APS&C) Garrison Academy Kharian**. The system operates on a decoupled client-server architecture.

---

## ⚠️ Critical Deployment Rule

> [!IMPORTANT]
> **Decoupled Infrastructure Enforcement:**
> - **Vercel** hosts ONLY the frontend single-page application (`https://apsacsgak.vercel.app`). Vercel does **NOT** compile or execute the Express backend.
> - **Render** hosts ONLY the persistent Node.js/Express REST API service (`https://apsacs.onrender.com/api/v1`).
> - **Neon** hosts the serverless PostgreSQL database backing Prisma ORM.

---

## 1. Production Architecture Overview

- **Frontend Deployment:** Hosted on **Vercel**
  - **URL:** [https://apsacsgak.vercel.app](https://apsacsgak.vercel.app)
  - **Framework:** React 18, TypeScript 5, Vite 5, Tailwind CSS
  - **Origin Config:** Locked to `https://apsacsgak.vercel.app` for sitemap, robots.txt, and canonical tags.
- **Backend API Deployment:** Hosted on **Render** (Web Service)
  - **Base URL:** [https://apsacs.onrender.com/api/v1](https://apsacs.onrender.com/api/v1)
  - **Health Check:** `https://apsacs.onrender.com/health`
  - **Runtime:** Node.js 20 LTS, Express 4, Prisma ORM 5
- **Database:** Hosted on **Neon PostgreSQL**
- **Media Storage:** **Cloudinary** integration for uploaded media with local disk fallback.

---

## 2. Deploying the Frontend to Vercel

### Step 1: Connect Repository to Vercel
1. Log in to [Vercel](https://vercel.com/) and create a new project.
2. Select the repository `umarazamdev/APSACS` (or `laplot8/APSACS`).

### Step 2: Configure Build Settings
- **Framework Preset:** Vite
- **Root Directory:** `./`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### Step 3: Configure Frontend Environment Variables
In Vercel **Project Settings → Environment Variables**:

| Variable Name | Required Value / Format | Purpose |
| :--- | :--- | :--- |
| `VITE_SITE_URL` | `https://apsacsgak.vercel.app` | Canonical site origin for SEO & sitemap |
| `VITE_API_URL` | `https://apsacs.onrender.com/api/v1` | Target Render API endpoint |

### Step 4: Single Page Application Rewrites
The root `vercel.json` ensures client-side routing works cleanly:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 3. Deploying the Backend API to Render

### Step 1: Create a Render Web Service
1. Log in to [Render](https://render.com/) and select **New + → Web Service**.
2. Connect your GitHub repository.

### Step 2: Configure Web Service Parameters
- **Name:** `aps-community-backend`
- **Root Directory:** `backend`
- **Environment:** `Node`
- **Build Command:** `npm run render-build` *(runs `npm install --include=dev && npx prisma generate && npm run build`)*
- **Start Command:** `npm start` *(runs `node dist/server.js`)*
- **Health Check Path:** `/health`

### Step 3: Configure Backend Environment Variables
Add the following in Render **Service Settings → Environment Variables**:

| Variable Name | Description | Example / Required Format |
| :--- | :--- | :--- |
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | API server port | `10000` (Render default) |
| `API_PREFIX` | Base path prefix | `/api/v1` |
| `DATABASE_URL` | Neon PostgreSQL pooled URL | `postgresql://user:password@ep-pooler.neon.tech/neondb?sslmode=require` |
| `DIRECT_URL` | Neon PostgreSQL direct URL | `postgresql://user:password@ep-direct.neon.tech/neondb?sslmode=require` |
| `JWT_SECRET` | 32+ char random string | *Generate with openssl rand -hex 32* |
| `JWT_REFRESH_SECRET` | 32+ char DIFFERENT random string | *Generate with openssl rand -hex 32* |
| `FRONTEND_URLS` | Allowed CORS origins | `https://apsacsgak.vercel.app` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary name (optional) | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary key (optional) | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary secret (optional) | `your_api_secret` |
| `CLOUDINARY_FOLDER` | Upload folder (optional) | `apsacs` |

---

## 4. Database Setup & Migration (Neon PostgreSQL)

1. Provision a PostgreSQL database on [Neon](https://neon.tech/).
2. Apply Prisma schema migrations to production:
   ```bash
   cd backend
   DATABASE_URL="postgresql://user:pass@ep-pooler.neon.tech/neondb?sslmode=require" npx prisma migrate deploy
   ```
3. Seed baseline admin account if necessary:
   ```bash
   SEED_ADMIN_EMAIL="admin@aps.edu.pk" SEED_ADMIN_PASSWORD="YourSecurePassword" npm run seed
   ```

---

## 5. SEO & Google Search Console Verification

- **Property URL:** `https://apsacsgak.vercel.app/`
- **Sitemap Submission:** `https://apsacsgak.vercel.app/sitemap.xml`
- **Indexable Pages:** 9 canonical public routes (`/`, `/about`, `/admissions`, `/news`, `/teachers`, `/gallery`, `/contact`, `/privacy-policy`, `/terms-and-conditions`).
- **GSC Verification File:** HTML verification token preserved in `public/` directory.

---

## 6. Pre-Flight Deployment Checklist

- [x] Run `npm run typecheck` (0 errors)
- [x] Run `npm run test` (3/3 tests pass)
- [x] Run `node scripts/seo-audit.mjs` (25/25 checks pass)
- [x] Run `node scripts/static-production-audit.mjs` (58/58 checks pass)
- [x] Run `npm run build` (Succeeds in ~4s)
- [x] Run `npm --prefix backend run typecheck` (0 errors)
- [x] Run `npm --prefix backend run test` (14/14 checks pass)
- [x] Verify live health check: `https://apsacs.onrender.com/health` returns `HTTP 200 OK`
- [x] Verify live bootstrap endpoint: `https://apsacs.onrender.com/api/v1/home-content/bootstrap` returns 10 payload keys
