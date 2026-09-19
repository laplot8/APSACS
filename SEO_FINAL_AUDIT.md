# SEO Final Audit Report & Operational Runbook

**Production URL:** `https://apsacsgak.vercel.app`  
**Sitemap Location:** `https://apsacsgak.vercel.app/sitemap.xml`  
**Robots Location:** `https://apsacsgak.vercel.app/robots.txt`  
**Implementation Date:** 2026-09-19  

---

## 1. System Architecture Overview

- **Production Origin Single Source of Truth:** Configured as `https://apsacsgak.vercel.app` in `src/config/seo.ts` and `scripts/generate-seo.mjs`.
- **Static HTML Prerendering:** Post-build script generates route-specific pre-rendered HTML files (`dist/about/index.html`, `dist/admissions/index.html`, etc.) featuring full `<title>`, `<meta>`, canonical links, OG tags, Twitter cards, and JSON-LD schema.
- **Client Head Management:** `SeoManager.tsx` updates document titles and meta tags dynamically during SPA client navigation.
- **Heading Semantics:** Header logo converted to `<span>` to guarantee single primary `<h1>` element per page.
- **XML Sitemap:** Excludes private, auth, and error routes. Features fixed `lastmod` dates (`2026-09-19`).
- **Robots TXT:** Explicitly points to `https://apsacsgak.vercel.app/sitemap.xml` and disallows `/dashboard`.

---

## 2. Google Search Console & Search Engine Submission Runbook

After Vercel deployment completes:

1. **Google Search Console Setup:**
   - Log into [Google Search Console](https://search.google.com/search-console).
   - Add Domain or URL Prefix Property: `https://apsacsgak.vercel.app`
   - Complete ownership verification using HTML tag or DNS record as appropriate.

2. **Submit XML Sitemap:**
   - Navigate to **Sitemaps** in GSC.
   - Enter `sitemap.xml` (Full URL: `https://apsacsgak.vercel.app/sitemap.xml`).
   - Click **Submit** and verify status reads **Success**.

3. **URL Inspection & Index Request:**
   - Use **URL Inspection** tool on primary public URLs (`https://apsacsgak.vercel.app/`, `/about`, `/admissions`, `/news`).
   - Click **Request Indexing** for immediate crawler queuing.

4. **Rich Results Validation:**
   - Verify structured data using [Google Rich Results Test](https://search.google.com/test/rich-results) for `EducationalOrganization`, `WebSite`, `WebPage`, `BreadcrumbList`, and `ContactPage`.

5. **Future Custom Domain Migration Note:**
   - If a custom domain (e.g. `apskharian.edu.pk`) is connected in the future, update `PRODUCTION_ORIGIN` in `src/config/seo.ts` and `scripts/generate-seo.mjs`, rebuild, and resubmit the new sitemap in Search Console.
