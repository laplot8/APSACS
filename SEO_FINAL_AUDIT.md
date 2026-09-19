# SEO Final Audit

Implemented a centralized route metadata map and runtime SEO manager for title, description, robots, canonical, Open Graph, Twitter cards and factual School/EducationalOrganization/WebSite/WebPage JSON-LD.

Private account/admin routes receive `noindex, nofollow, noarchive`. Public routes are included in the sitemap generator. The homepage now has a real H1. Baseline placeholder social-domain metadata was removed. The production origin is configurable using `VITE_SITE_URL`, preventing hard-coded localhost or a guessed deployment domain.

Deployment action: set the real `VITE_SITE_URL`, run `npm run seo:generate`, then submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools. Validate structured data and social previews after deployment.
