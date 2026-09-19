import fs from 'node:fs';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const html = fs.readFileSync('index.html', 'utf8');
const robots = fs.readFileSync('public/robots.txt', 'utf8');
const seo = fs.readFileSync('src/config/seo.ts', 'utf8');
const manager = fs.readFileSync('src/components/seo/SeoManager.tsx', 'utf8');
const app = fs.readFileSync('src/App.tsx', 'utf8');
const paths = [...app.matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1]);

ok('Base title present', /<title>[^<]+<\/title>/.test(html));
ok('Base description present', /name="description"/.test(html));
ok('Route metadata map present', /PUBLIC_ROUTES/.test(seo));
ok('Canonical engine present', /canonical/.test(manager));
ok('Robots metadata engine present', /noindex, nofollow/.test(manager));
ok('Open Graph metadata present', /og:title/.test(manager) && /og:image/.test(manager));
ok('Twitter metadata present', /twitter:card/.test(manager));
ok('JSON-LD present', /application\/ld\+json/.test(manager));
ok('Robots txt format valid', /Allow: \//.test(robots));
ok('Sitemap declared', /Sitemap:/.test(robots));
ok('No localhost in base metadata', !/localhost/.test(html));

const publicRoutes = [
  '/',
  '/about',
  '/admissions',
  '/news',
  '/teachers',
  '/gallery',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
];

for (const route of publicRoutes) ok(`Metadata: ${route}`, seo.includes(`'${route}'`));
for (const route of ['/dashboard', '/auth', '/forgot-password', '/privacy-policy', '/terms-and-conditions'])
  ok(`Route exists: ${route}`, paths.includes(route));

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? '✓' : '✗'} ${c.name}${c.detail ? `: ${c.detail}` : ''}`);
console.log(`\nSEO audit: ${checks.length - failed.length}/${checks.length} checks passed.`);
if (failed.length) process.exit(1);
