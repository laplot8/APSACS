# SEO Research & Strategy Document

**Institution:** APS&C Garrison Academy Kharian (GAK)  
**Production Origin:** `https://apsacsgak.vercel.app`  
**Audit & Implementation Date:** 2026-09-19  

---

## 1. Executive Summary & Brand Positioning

APS&C Garrison Academy Kharian operates under the Army Public Schools and Colleges System (APSACS). Primary audience searches encompass institutional information, admissions criteria, academic programs, school calendar & events, faculty directories, campus life media, and contact/location details.

### Search Entity & Naming Architecture
- **Primary Desktop / Main Brand Name:** `APS&C Garrison Academy Kharian`
- **Short Mobile Branding:** `APS&C GAK` / `APS Kharian`
- **Factually Verified Alternate Names:** `APSACS Kharian`, `Garrison Academy Kharian`, `APS&C Garrison Academy Kharian Cantt`

---

## 2. SEO Principles & Integrity Compliance

- **Zero Keyword Stuffing:** All metadata and content reflect natural, human-readable prose.
- **Zero Content Fabrication:** No fake testimonials, non-existent achievements, or false contact information.
- **Zero Doorway / Hidden Text:** No hidden divs, off-screen text manipulation, or artificial search landing pages.
- **Strict Canonicalization:** Every indexable route self-canonicalizes to `https://apsacsgak.vercel.app/{route}`.
- **Crawl & Index Isolation:** Auth and private user dashboard areas carry strict `noindex, nofollow, noarchive` directives and are omitted from XML sitemaps.

---

## 3. Dynamic & Static Prerendering Hybrid Strategy

1. **Build-Time Prerendering:** Generating static HTML files for each route in `dist/` ensures Googlebot, Bingbot, and social crawlers (Facebook, X, LinkedIn, WhatsApp) receive pre-rendered route-specific `<title>`, `<meta>`, `<link rel="canonical">`, and `<script type="application/ld+json">` metadata on initial HTTP fetch without needing JavaScript execution.
2. **Client-Side Hydration & Dynamic Updates:** `SeoManager.tsx` continuously updates browser document titles, metadata, and JSON-LD schema during client-side single-page app (SPA) routing transitions.
