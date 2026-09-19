# Changelog — APS&C Garrison Academy Kharian

All notable changes to the APS&C Garrison Academy Kharian project are documented in this file.

---

## [v1.0.0] - 2026-09-20 — Final Production Release

### 🚀 Production Architecture & Infrastructure
- **Decoupled Architecture:** Separated frontend SPA hosting on Vercel ([https://apsacsgak.vercel.app](https://apsacsgak.vercel.app)) from backend REST API hosting on Render ([https://apsacs.onrender.com/api/v1](https://apsacs.onrender.com/api/v1)).
- **Consolidated Bootstrap API:** Replaced 14 individual initial API calls with 1 consolidated endpoint (`/api/v1/home-content/bootstrap`), fetching all homepage payload objects in a single HTTP round-trip (~500ms TTFB warm).
- **Database Storage:** Connected Prisma ORM to serverless PostgreSQL database on Neon.
- **Edge CORS & Caching:** Added `Cache-Control` header optimization (`public, max-age=60, s-maxage=300, stale-while-revalidate=600`) and CORS origin allowlisting for Vercel production frontend.

### ⚡ Performance & Image Optimization
- **Responsive WebP Encoding:** Compressed image assets to lossy WebP at quality 90–95 with HTML `<picture>` element fallback support, saving ~460 KiB on mobile viewports.
- **LCP Hero Preloading:** Added high-priority fetch tags (`fetchpriority="high"`) and preloads in `<head>` for active hero slider images.
- **Code Splitting & Bundling:** Optimized Vite React bundle splitting into granular chunks, achieving static HTML prerendering and build times under 4.5 seconds.

### 🎯 SEO & Google Search Console
- **Lighthouse SEO 100:** Fixed scored anchor warning (`Links do not have descriptive text`), replacing generic text (`Learn More`, `Read More`) with descriptive labels (`Explore Our School`, `School News & Events`).
- **Google Search Console:** Verified property `https://apsacsgak.vercel.app/` with HTML token in `public/` and submitted `sitemap.xml`.
- **Structured Data:** Built JSON-LD schemas (`School`, `EducationalOrganization`, `WebSite`, `BreadcrumbList`) locked to production domain `https://apsacsgak.vercel.app`.
- **Sitemap & Robots:** Automated build-time generation of `sitemap.xml` discovering 9 canonical public routes (`/`, `/about`, `/admissions`, `/news`, `/teachers`, `/gallery`, `/contact`, `/privacy-policy`, `/terms-and-conditions`).

### ♿ Accessibility & UI/UX
- **DOM Nesting Fixes:** Eliminated invalid `a > button` DOM nesting across Header and Home components using `<Button asChild><Link to="...">...</Link></Button>`.
- **WCAG AAA Compliance:** Verified high-contrast text color tokens (`text-slate-800`, `text-navy-900`) across all cards and dark backgrounds.
- **Keyboard Navigation:** Enhanced visible focus rings, ARIA labels, and touch targets across mobile menus and interactive controls.

### 🛡️ Security & Authentication
- **Backend JWT Auth:** Database-backed access and refresh token rotation with hashed refresh tokens, session revocation, and bcrypt password hashing.
- **Rate Limiting & Headers:** Enforced Express rate limits and Helmet security headers on API endpoints.
- **Secret Hygiene:** Verified zero hardcoded credentials or API secrets across client and server source files.

---

## [v0.9.0] - 2026-09-17 — Initial Production Candidate

- Replaced 501 mock handlers with Prisma PostgreSQL persistence for all content domains.
- Added real persistence for community posts, comments, likes, polls, and notifications.
- Created static production audit script (`node scripts/static-production-audit.mjs`) and SEO audit script (`node scripts/seo-audit.mjs`).
- Integrated dynamic legal pages (`/privacy-policy`, `/terms-and-conditions`).
- Preserved Hantalyze attribution and institutional design standards.
