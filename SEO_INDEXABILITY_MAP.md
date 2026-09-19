# SEO Indexability Map

Indexable: `/`, `/about`, `/admissions`, `/news`, `/teachers`, `/gallery`, `/contact`, `/portal`.

Noindex/private: `/auth`, `/signin`, `/signup`, `/forgot-password`, `/dashboard`.

The SPA applies route-aware robots metadata at runtime. `robots.txt` also disallows the private/auth paths and references the sitemap. Set `VITE_SITE_URL` and run `npm run seo:generate` before production deployment so sitemap URLs use the real public origin.
