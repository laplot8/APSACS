import fs from 'node:fs';
const raw = (process.env.SITE_URL || process.env.VITE_SITE_URL || '').trim();
const origin = raw ? raw.replace(/\/$/, '') : 'https://example.invalid';
const routes = ['/', '/about', '/admissions', '/news', '/teachers', '/gallery', '/contact', '/portal'];
const today = new Date().toISOString().slice(0, 10);
const urls = routes.map((path) => `  <url><loc>${origin}${path}</loc><lastmod>${today}</lastmod><changefreq>${path === '/news' ? 'weekly' : 'monthly'}</changefreq></url>`).join('\n');
fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
if (origin !== 'https://example.invalid') {
  const robots = fs.readFileSync('public/robots.txt', 'utf8').replace(/Sitemap:.*$/m, `Sitemap: ${origin}/sitemap.xml`);
  fs.writeFileSync('public/robots.txt', robots);
} else {
  console.warn('SITE_URL/VITE_SITE_URL not set; sitemap uses example.invalid until deployment configuration is provided.');
}
