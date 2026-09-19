# Maintenance & Operations Guide — APS&C Garrison Academy Kharian

This document provides operational instructions for maintaining, updating, and troubleshooting the **APS&C Garrison Academy Kharian** web platform.

---

## 🛠️ Routine Content Updates (Admin Dashboard)

The platform includes an Admin Control Panel accessible at `/dashboard` (or `/auth` login).

### 1. Updating Hero Sliders
1. Log in to the portal as an **Admin** user.
2. Navigate to **Admin Panel → Content Management → Hero Sliders**.
3. Edit slider title, subtitle, image URL, or CTA destination link.
4. Click **Save Sliders**. Changes persist to the backend PostgreSQL database and invalidate client browser caches.

### 2. Updating Announcements & News Ticker
1. Navigate to **Admin Panel → Announcements**.
2. Add or toggle active announcements. The news ticker at `/` updates dynamically.

### 3. Adding News Articles & Upcoming Events
1. Navigate to **Admin Panel → News & Events**.
2. Create news items with title, publication date, venue, category, and full content.

---

## 🚀 Deployment & Hosting Management

### Frontend (Vercel)
- **Dashboard:** [https://vercel.com/dashboard](https://vercel.com/dashboard)
- **Automatic Deploys:** Pushing commits to branch `main` on GitHub automatically triggers a production deployment.
- **Rollbacks:** To revert to a previous deployment, open Vercel Deployments tab and click **Instant Rollback**.

### Backend API (Render)
- **Dashboard:** [https://dashboard.render.com](https://dashboard.render.com)
- **Manual Redeploy:** Select `aps-community-backend` Web Service → **Manual Deploy → Deploy latest commit**.
- **Logs:** View live server logs under **Logs** in the Render Dashboard.

---

## 🧪 Running Operational Verification Tests

Whenever modifying source code or updating dependencies, run the verification suite:

```bash
# Frontend verification
npm run typecheck
npm run test
node scripts/seo-audit.mjs
node scripts/static-production-audit.mjs
npm run build

# Backend verification
npm --prefix backend run typecheck
npm --prefix backend run test
```

---

## 🔍 Google Search Console & Sitemap Maintenance

- **Sitemap Location:** `https://apsacsgak.vercel.app/sitemap.xml`
- **Regenerating Sitemap:** Sitemaps auto-generate during `npm run build`.
- **Search Console Re-indexing:** If new public pages are added to `src/pages/`, update indexable routes in `src/config/seo.ts` and `scripts/generate-seo.mjs`, then re-submit in Google Search Console.

---

## 🔐 Environment Variables & Key Rotation

To rotate JWT secrets or database credentials:
1. Generate a new cryptographically secure secret: `openssl rand -hex 32`
2. Update `JWT_SECRET` and `JWT_REFRESH_SECRET` in **Render Service Settings → Environment Variables**.
3. Redeploy backend API. (Note: Rotating JWT secrets invalidates active sessions, requiring users to log in again).

---

## 🗄️ Database Backup & Maintenance (Neon)

- **Database Provider:** [Neon Console](https://console.neon.tech/)
- **Point-in-time Restore:** Neon provides automatic point-in-time recovery for PostgreSQL branches.
- **Applying Schema Changes:** Always apply migrations locally first via `npx prisma migrate dev`, then deploy to production via `npx prisma migrate deploy`.
