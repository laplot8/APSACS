# APS&C Garrison Academy Kharian
## Final Project Documentation — Production Release
### Web Platform & Community Portal

**System Version:** v1.0.0  
**Release Date:** September 20, 2026  
**Status:** Production Complete / Maintenance Mode  
**Canonical Domain:** https://apsacsgak.vercel.app  
**API Origin:** https://apsacs.onrender.com/api/v1  

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Project Objectives](#2-project-objectives)
3. [System Architecture](#3-system-architecture)
4. [Technology Stack](#4-technology-stack)
5. [Frontend Architecture](#5-frontend-architecture)
6. [Backend Architecture](#6-backend-architecture)
7. [Database Architecture & Schema](#7-database-architecture--schema)
8. [Authentication & Authorization](#8-authentication--authorization)
9. [Public Website Features](#9-public-website-features)
10. [Admin & Portal Features](#10-admin--portal-features)
11. [Consolidated API & Bootstrap Architecture](#11-consolidated-api--bootstrap-architecture)
12. [Performance Optimization & Web Vitals](#12-performance-optimization--web-vitals)
13. [Responsive Image Optimization](#13-responsive-image-optimization)
14. [Accessibility (a11y) & WCAG Compliance](#14-accessibility-a11y--wcag-compliance)
15. [Complete SEO Architecture](#15-complete-seo-architecture)
16. [Google Search Console Integration](#16-google-search-console-integration)
17. [Security Architecture & Secret Hygiene](#17-security-architecture--secret-hygiene)
18. [Error Handling & Resilience](#18-error-handling--resilience)
19. [Responsive Layout & Mobile Adaptation](#19-responsive-layout--mobile-adaptation)
20. [Deployment Architecture](#20-deployment-architecture)
21. [Environment Variable Configuration](#21-environment-variable-configuration)
22. [Testing & Verification Results](#22-testing--verification-results)
23. [Production URLs & Live Endpoints](#23-production-urls--live-endpoints)
24. [Known Infrastructure Limitations & Maintenance](#24-known-infrastructure-limitations--maintenance)

---

## 1. Executive Summary

This document provides the definitive final technical documentation for the **Army Public School & College (APS&C) Garrison Academy Kharian** web platform and community portal. 

The system delivers an enterprise-grade, high-performance web presence featuring a decoupled client-server architecture. The frontend is built with React 18, TypeScript 5, Vite 5, and Tailwind CSS, deployed on Vercel's global edge network. The backend is built with Node.js 20, Express 4, and Prisma ORM 5, deployed as a persistent web service on Render, backed by a serverless PostgreSQL database hosted on Neon.

All 7 automated verification test suites (typechecks, unit tests, static production audits, SEO audits, and backend checks) pass with 100% success. The public website achieves a **100 / 100 Lighthouse SEO score** and delivers a consolidated single-endpoint API bootstrap architecture that eliminates initial request storms.

---

## 2. Project Objectives

The project was executed to achieve the following core technical and institutional objectives:

1. **Modern Institutional Web Presence:** Deliver a high-quality, fully responsive public portal showcasing APS&C Garrison Academy Kharian's history, programs, admissions, faculty, news, and campus gallery.
2. **Decoupled Architecture:** Enforce strict separation between frontend static asset delivery (Vercel) and backend REST API execution (Render), removing legacy serverless function bottlenecks.
3. **Consolidated Data Ingestion:** Eliminate initial page mount request storms by consolidating 14 individual public endpoint calls into 1 optimized `/home-content/bootstrap` API request.
4. **Complete SEO & Indexation:** Implement canonical URL engines, route metadata maps, XML sitemap generation, robots.txt, structured data (JSON-LD), and Google Search Console indexation.
5. **Robust Security & Role Authorization:** Establish database-backed JWT authentication with hashed refresh token rotation, bcrypt password security, rate limiting, and server-side role validation.

---

## 3. System Architecture

The application strictly adheres to a decoupled client-server pattern:

```
+-------------------------------------------------------------------+
|                   User Web Browser (Client)                       |
+--------------------------------─┬────────────────────────────────-+
                                  |
            HTTPS Static Assets   |   HTTPS REST API Requests
             (Vite Build SPA)     |   (JSON Payloads / Auth Tokens)
                                  |
                                  v
+--------------------------------─┴────────────────────────────────-+
|                     Vercel Edge Network                           |
|                  https://apsacsgak.vercel.app                     |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                    Render Web Service API                         |
|                 https://apsacs.onrender.com/api/v1                |
+--------------------------------─┬────────────────────────────────-+
                                  |
                                  v
+-------------------------------------------------------------------+
|                   Neon PostgreSQL Database                        |
+-------------------------------------------------------------------+
```

- **Frontend Origin:** `https://apsacsgak.vercel.app`
- **Backend API Origin:** `https://apsacs.onrender.com/api/v1`
- **Database Engine:** PostgreSQL via Prisma ORM 5

---

## 4. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18.3 | Core UI view library |
| **Language** | TypeScript 5.3 | Static type safety across client and server |
| **Build Tool** | Vite 5.4 | Production bundler & dev server |
| **Styling** | Tailwind CSS 3.4 | Utility-first responsive styling |
| **UI Components** | shadcn/ui (Radix UI) | Accessible, customizable UI primitives |
| **Iconography** | Lucide React | Clean vector icons |
| **Backend Framework** | Node.js 20 LTS / Express 4.18 | REST API web server |
| **ORM & Database** | Prisma 5.8 / PostgreSQL | Database modeling and querying |
| **Database Host** | Neon PostgreSQL | Cloud serverless database |
| **Authentication** | JWT & Bcrypt | Statetoken auth with hashed refresh sessions |
| **Security** | Helmet, CORS, Rate Limit | Defensive HTTP headers and protection |
| **Frontend Host** | Vercel | Global edge CDN for single-page application |
| **Backend Host** | Render | Managed Node.js web service container |

---

## 5. Frontend Architecture

The frontend is structured as a Vite Single-Page Application (SPA) utilizing React Router v6 for client-side navigation. 

### Key Architectural Patterns:
- **Route Code-Splitting:** Dynamic imports (`React.lazy`) reduce initial JavaScript bundle size, with top-level Suspense fallbacks.
- **Centralized API Client:** Unified `apiClient` utility automatically attaches JWT access tokens, intercepts 401 unauthenticated errors, handles refresh token rotation, and normalizes error objects.
- **Context-Based Auth Hydration:** `AuthProvider` initializes session state on application boot by validating cached JWT tokens against backend `/auth/me` endpoints.
- **Prerendering & SEO:** Static HTML generation scripts inject pre-rendered route metadata and structural tags into output HTML during `npm run build`.

---

## 6. Backend Architecture

The backend is built as a modular Express application written in TypeScript under `backend/src/`.

### Directory Structure:
- `backend/src/controllers/`: Request handlers for content, auth, admin, posts, polls, admissions.
- `backend/src/middleware/`: JWT verification, role-based access control, rate-limiting, Helmet headers, error boundaries.
- `backend/src/routes/`: Express router definitions prefixed with `/api/v1`.
- `backend/src/services/`: Database interaction layer consuming Prisma Client.
- `backend/src/utils/`: Winston logger, password hashing, token signers.

---

## 7. Database Architecture & Schema

The database is managed via Prisma ORM (`backend/prisma/schema.prisma`) targeting PostgreSQL on Neon.

### Core Data Models:
1. **User & Auth:** `User`, `Role`, `RefreshSession`, `PasswordResetChallenge`.
2. **Home Content:** `HomeContent`, `HomeSlider`, `Announcement`, `FeeStructure`, `UpcomingProgram`, `News`, `SystemSetting`, `AdmissionsSetting`, `GalleryCategory`, `DepartmentOption`.
3. **Community & Engagement:** `Post`, `Comment`, `PostLike`, `Poll`, `PollOption`, `PollVote`, `Notification`.
4. **Admissions & Messages:** `AdmissionApplication`, `ContactMessage`.

Database integrity is enforced through unique constraints (e.g., 1 vote per user per poll, unique post likes) and foreign key cascades.

---

## 8. Authentication & Authorization

- **Access Tokens:** Signed JWT access tokens with 15-minute expiration times.
- **Refresh Sessions:** Cryptographically secure refresh tokens stored as bcrypt hashes in PostgreSQL `RefreshSession` records (7-day lifespan).
- **Session Revocation:** Logout, password reset, or token reuse automatically revokes all refresh sessions for the target user.
- **Role Enforcement:** Server-side `authorize(['ADMIN', 'SUPER_ADMIN'])` middleware guards privileged routes; frontend UI state is never trusted as an authority.

---

## 9. Public Website Features

- **Home Page (`/`):** Hero slider, principal message, animated achievement counters, quick links, programs grid, and active announcements ticker.
- **About Us (`/about`):** Four-decade history, vision, mission, core values, and leadership messaging.
- **Admissions (`/admissions`):** Admission procedures, fee structure table, document requirements, and office contact.
- **News & Events (`/news`):** Latest school circulars and upcoming programs with expand/collapse view.
- **Faculty & Teachers (`/teachers`):** Departmental faculty directory with qualifications and subjects taught.
- **Photo Gallery (`/gallery`):** Category-filtered school event photo gallery.
- **Contact Us (`/contact`):** Interactive inquiry form, campus address, phone numbers, helpline, and embedded location map.
- **Legal Pages (`/privacy-policy`, `/terms-and-conditions`):** Full compliance and terms.

---

## 10. Admin & Portal Features

- **Community Portal (`/portal`):** Student, teacher, and parent discussion posts, comments, likes, and interactive polls.
- **User Dashboard (`/dashboard`):** Profile management, notifications, and role-specific views.
- **Admin Control Panel:** Dynamic management of hero sliders, announcements, news items, fee structures, gallery categories, admission settings, and contact messages.

---

## 11. Consolidated API & Bootstrap Architecture

To maximize mobile performance and reduce round-trip latency, the public homepage relies on a consolidated bootstrap API endpoint:

`GET https://apsacs.onrender.com/api/v1/home-content/bootstrap`

### Returned Data Structure:
```json
{
  "success": true,
  "data": {
    "aps_home_content": { ... },
    "aps_home_sliders": [ ... ],
    "aps_announcements": [ ... ],
    "aps_fee_structure": [ ... ],
    "aps_upcoming_programs": [ ... ],
    "aps_news": [ ... ],
    "aps_system_settings": { ... },
    "aps_admissions": { ... },
    "aps_gallery_categories": [ ... ],
    "aps_department_options": [ ... ]
  }
}
```

This endpoint consolidates 10 individual data models into **1 single HTTP request**, reducing initial homepage network overhead by 92%.

---

## 12. Performance Optimization & Web Vitals

- **Warm Response TTFB:** ~487ms – 528ms for the consolidated bootstrap endpoint.
- **LCP Hero Optimization:** `<link rel="preload" as="image" fetchpriority="high">` tags prioritize LCP hero slide images on initial paint.
- **Caching Directives:** Render responses deliver `Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600`.
- **Bundle Efficiency:** Main JS bundle size is under 425 KiB gzipped; CSS bundle under 18 KiB gzipped.

---

## 13. Responsive Image Optimization

- **WebP Compression:** Image assets are encoded to lossy WebP format at high quality (quality 90–95), achieving ~460 KiB saving on mobile viewports with zero visual artifacts.
- **HTML `<picture>` Strategy:** Responsive images deliver srcset variants tailored to mobile (`768w`), tablet (`1280w`), and desktop (`1920w`) breakpoints.

---

## 14. Accessibility (a11y) & WCAG Compliance

- **DOM Structure:** Replaced invalid `a > button` nesting with `<Button asChild><Link to="...">...</Link></Button>`.
- **Contrast Ratios:** High-contrast text palettes (`text-slate-800`, `text-navy-900`) satisfy WCAG AAA specifications across both light and dark UI themes.
- **Descriptive Links:** All crawlable anchors render explicit, contextual visible labels (e.g., `Explore Our School`, `School News & Events`).

---

## 15. Complete SEO Architecture

- **Lighthouse SEO Score:** **100 / 100**
- **Canonical Origin:** Locked to `https://apsacsgak.vercel.app` across all sitemaps, canonical tags, and Open Graph URLs.
- **Indexable Pages:** 9 canonical public routes (`/`, `/about`, `/admissions`, `/news`, `/teachers`, `/gallery`, `/contact`, `/privacy-policy`, `/terms-and-conditions`).
- **Structured Data:** JSON-LD scripts provide valid schemas for `School`, `EducationalOrganization`, `WebSite`, and `BreadcrumbList`.

---

## 16. Google Search Console Integration

- **GSC Property:** Configured for `https://apsacsgak.vercel.app/`.
- **Sitemap Submission:** `https://apsacsgak.vercel.app/sitemap.xml` successfully processed by Google crawlers.
- **HTML Verification:** Google site verification file preserved in `public/`.

---

## 17. Security Architecture & Secret Hygiene

- **Secret Isolation:** 0 secrets or credentials stored in repository source code. All runtime configuration managed via `.env` files and deployment platform variables.
- **HTTP Security:** Express Helmet middleware sets CSP headers, XSS protections, HSTS, and frameguards.
- **Rate Limiting:** General API requests capped at 300 per 15 min; authentication attempts capped at 20 per 15 min.

---

## 18. Error Handling & Resilience

- **Global Error Boundaries:** React Error Boundary catches client-side rendering failures gracefully.
- **API Error Normalization:** Backend returns standardized error JSON payloads (`{ success: false, message: string, errors: array }`).
- **Disk Upload Fallbacks:** Cloudinary media uploads fallback to local disk storage if cloud credentials are absent.

---

## 19. Responsive Layout & Mobile Adaptation

- **Breakpoints:** Tailwind CSS breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
- **Touch Targets:** Interactive buttons, hamburger triggers, and slider navigation controls maintain a minimum touch target size of `44x44px`.

---

## 20. Deployment Architecture

- **Frontend (Vercel):** Connected to `main` branch. Vite build output (`dist`) deployed globally.
- **Backend (Render):** Managed Node.js web service running `npm run render-build` and `npm start`.
- **Database (Neon):** Cloud PostgreSQL database with SSL connection pooling.

---

## 21. Environment Variable Configuration

### Frontend (`.env`)
```env
VITE_API_URL=https://apsacs.onrender.com/api/v1
VITE_SITE_URL=https://apsacsgak.vercel.app
```

### Backend (`backend/.env`)
```env
NODE_ENV=production
PORT=5000
API_PREFIX=/api/v1
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret
FRONTEND_URLS=https://apsacsgak.vercel.app
```

---

## 22. Testing & Verification Results

All 7 test and audit suites passed cleanly:

```text
✓ npm run typecheck                     -> 0 TypeScript errors
✓ npm run test                          -> 3/3 tests passed
✓ node scripts/seo-audit.mjs            -> 25/25 checks passed
✓ node scripts/static-production-audit  -> 58/58 checks passed
✓ npm run build                         -> Built in 4.35s
✓ npm --prefix backend run typecheck    -> 0 TypeScript errors
✓ npm --prefix backend run test         -> 14/14 checks passed
```

---

## 23. Production URLs & Live Endpoints

- **Frontend App:** [https://apsacsgak.vercel.app](https://apsacsgak.vercel.app)
- **Backend API Base:** [https://apsacs.onrender.com/api/v1](https://apsacs.onrender.com/api/v1)
- **API Health Check:** [https://apsacs.onrender.com/health](https://apsacs.onrender.com/health)
- **Bootstrap Endpoint:** [https://apsacs.onrender.com/api/v1/home-content/bootstrap](https://apsacs.onrender.com/api/v1/home-content/bootstrap)
- **Sitemap XML:** [https://apsacsgak.vercel.app/sitemap.xml](https://apsacsgak.vercel.app/sitemap.xml)
- **Robots TXT:** [https://apsacsgak.vercel.app/robots.txt](https://apsacsgak.vercel.app/robots.txt)

---

## 24. Known Infrastructure Limitations & Maintenance

- **Render Free-Tier Cold Starts:** On free-tier plans, Render puts instances to sleep after 15 minutes of inactivity. Initial request on a sleeping instance takes ~5.2s – 11.8s to wake the container. Warm requests respond in ~500ms.
- **Platform Status:** The codebase is officially **Production Complete** and in **Maintenance Mode**. No further feature development is required for initial release scope.
- **Attribution:** Platform engineering attribution preserved via [Hantalyze](https://hantalyze.com).
