import fs from 'node:fs';
import path from 'node:path';

const raw = (process.env.SITE_URL || process.env.VITE_SITE_URL || '').trim();
const origin = raw ? raw.replace(/\/$/, '') : 'https://apsacsgak.vercel.app';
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

// 1. Generate Sitemap XML without lastmod to avoid artificial build date generation
const urls = publicRoutes
  .map((routePath) => `  <url><loc>${origin}${routePath === '/' ? '/' : routePath}</loc></url>`)
  .join('\n');

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

fs.writeFileSync('public/sitemap.xml', sitemapContent);
if (fs.existsSync('dist')) {
  fs.writeFileSync('dist/sitemap.xml', sitemapContent);
}

// 2. Generate Robots TXT allowing crawlers to reach pages for reading noindex meta directives
const robotsContent = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
fs.writeFileSync('public/robots.txt', robotsContent);
if (fs.existsSync('dist')) {
  fs.writeFileSync('dist/robots.txt', robotsContent);
}

console.log(`Generated sitemap.xml and robots.txt with origin: ${origin}`);

// 3. Build-Time Static HTML Prerendering for dist/
const distPath = path.resolve('dist');
const templatePath = path.join(distPath, 'index.html');

if (fs.existsSync(templatePath)) {
  const baseHtml = fs.readFileSync(templatePath, 'utf8');

  const school = {
    name: 'APS&C Garrison Academy Kharian',
    alternateNames: ['APS&C Kharian', 'APSACS Kharian', 'Garrison Academy Kharian', 'APS&C Garrison Academy Kharian Cantt'],
    phone: '+92 53 9240263',
    email: 'info@aps.edu.pk',
    social: [
      'https://www.facebook.com/apsacgakcampusofficial',
      'https://twitter.com/APSKharian',
      'https://www.instagram.com/garrisonacademy_gak_official',
    ],
  };

  const routeMetadata = {
    '/': {
      title: 'APS&C Garrison Academy Kharian | Official Website',
      description: 'Welcome to APS&C Garrison Academy Kharian (GAK). Discover our academic programs, admissions process, campus news, faculty, and student achievements under the APSACS system.',
      indexable: true,
      schemaType: 'EducationalOrganization',
    },
    '/about': {
      title: 'About APS Kharian | Garrison Academy Kharian',
      description: 'Learn about the history, educational philosophy, leadership, campus facilities, and academic excellence of APS&C Garrison Academy Kharian.',
      indexable: true,
      schemaType: 'EducationalOrganization',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'About Us', item: '/about' }],
    },
    '/admissions': {
      title: 'Admissions | APS&C Garrison Academy Kharian',
      description: 'Find admission guidelines, eligibility criteria, application process, required documents, and fee details for APS&C Garrison Academy Kharian.',
      indexable: true,
      schemaType: 'WebPage',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'Admissions', item: '/admissions' }],
    },
    '/news': {
      title: 'News & Events | APS&C Garrison Academy Kharian',
      description: 'Stay updated with the latest school news, upcoming academic events, sports galas, and parent-teacher meeting announcements at APS Kharian.',
      indexable: true,
      schemaType: 'CollectionPage',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'News & Events', item: '/news' }],
    },
    '/teachers': {
      title: 'Faculty & Staff | APS&C Garrison Academy Kharian',
      description: 'Meet the dedicated teaching staff, department heads, and educational leadership team at APS&C Garrison Academy Kharian.',
      indexable: true,
      schemaType: 'WebPage',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'Faculty & Teachers', item: '/teachers' }],
    },
    '/gallery': {
      title: 'School Photo & Video Gallery | APS Kharian',
      description: 'Browse photos and media highlighting campus life, sports events, science exhibitions, and co-curricular activities at APS&C Garrison Academy Kharian.',
      indexable: true,
      schemaType: 'ImageGallery',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'Gallery', item: '/gallery' }],
    },
    '/contact': {
      title: 'Contact APS Kharian | Phone, Email & Location',
      description: 'Contact APS&C Garrison Academy Kharian. Phone: +92 53 9240263. Address: Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan.',
      indexable: true,
      schemaType: 'ContactPage',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'Contact Us', item: '/contact' }],
    },
    '/privacy-policy': {
      title: 'Privacy Policy | APS&C Garrison Academy Kharian',
      description: 'Read the official Privacy Policy of APS&C Garrison Academy Kharian regarding data protection, student records, and portal security.',
      indexable: true,
      schemaType: 'WebPage',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'Privacy Policy', item: '/privacy-policy' }],
    },
    '/terms-and-conditions': {
      title: 'Terms and Conditions | APS&C Garrison Academy Kharian',
      description: 'Review the terms of use and institutional policies governing the official website and portal of APS&C Garrison Academy Kharian.',
      indexable: true,
      schemaType: 'WebPage',
      breadcrumbs: [{ name: 'Home', item: '/' }, { name: 'Terms and Conditions', item: '/terms-and-conditions' }],
    },
    '/portal': {
      title: 'Community Portal | APS Kharian',
      description: 'Community portal overview for APS&C Garrison Academy Kharian.',
      indexable: false,
    },
    '/auth': {
      title: 'Sign In & Portal Access | APS Kharian',
      description: 'Authentication portal for students, faculty, and staff of APS&C Garrison Academy Kharian.',
      indexable: false,
    },
    '/forgot-password': {
      title: 'Forgot Password | APS Kharian Portal',
      description: 'Reset your password for the APS&C Garrison Academy Kharian account.',
      indexable: false,
    },
    '/dashboard': {
      title: 'User Dashboard | APS Kharian Portal',
      description: 'Private dashboard for authorized users of APS&C Garrison Academy Kharian.',
      indexable: false,
    },
    '/404': {
      title: 'Page Not Found | APS&C Garrison Academy Kharian',
      description: 'The requested page could not be found on APS&C Garrison Academy Kharian.',
      indexable: false,
    },
  };

  for (const [routePath, meta] of Object.entries(routeMetadata)) {
    const canonical = `${origin}${routePath === '/' ? '/' : routePath}`;
    const socialImage = `${origin}/social-preview.jpg`;
    const robots = meta.indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow, noarchive';

    let graph = [];
    if (meta.indexable) {
      graph.push(
        {
          '@type': ['School', 'EducationalOrganization'],
          '@id': `${origin}/#school`,
          name: school.name,
          alternateName: school.alternateNames,
          url: origin,
          telephone: school.phone,
          email: school.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Quaid-e-Azam Avenue',
            addressLocality: 'Kharian Cantt',
            addressRegion: 'Punjab',
            postalCode: '50070',
            addressCountry: 'PK',
          },
          sameAs: school.social,
        },
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          url: origin,
          name: school.name,
        },
        {
          '@type': meta.schemaType || 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: meta.title,
          description: meta.description,
          isPartOf: { '@id': `${origin}/#website` },
        }
      );

      if (meta.breadcrumbs && meta.breadcrumbs.length > 0) {
        graph.push({
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: meta.breadcrumbs.map((bc, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: bc.name,
            item: `${origin}${bc.item}`,
          })),
        });
      }
    }

    const headTags = [
      `<title>${meta.title}</title>`,
      `<meta name="description" content="${meta.description}" />`,
      `<meta name="robots" content="${robots}" />`,
      meta.indexable ? `<link rel="canonical" href="${canonical}" />` : '',
      `<meta property="og:title" content="${meta.title}" />`,
      `<meta property="og:description" content="${meta.description}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="${school.name}" />`,
      meta.indexable ? `<meta property="og:url" content="${canonical}" />` : '',
      `<meta property="og:image" content="${socialImage}" />`,
      `<meta property="og:image:alt" content="${school.name} Social Banner" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${meta.title}" />`,
      `<meta name="twitter:description" content="${meta.description}" />`,
      `<meta name="twitter:image" content="${socialImage}" />`,
      meta.indexable
        ? `<script id="aps-structured-data" type="application/ld+json">${JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': graph,
          })}</script>`
        : '',
    ]
      .filter(Boolean)
      .join('\n    ');

    let prerendered = baseHtml
      .replace(/<title>.*?<\/title>/, '')
      .replace(/<meta name="description".*?\/>/, '')
      .replace(/<meta name="robots".*?\/>/, '')
      .replace(/<meta property="og:.*?\/>/g, '')
      .replace(/<meta name="twitter:.*?\/>/g, '')
      .replace(/<link rel="canonical".*?\/>/g, '')
      .replace(/<\/head>/, `    ${headTags}\n  </head>`);

    if (routePath === '/') {
      fs.writeFileSync(templatePath, prerendered);
    } else {
      const cleanRoute = routePath.replace(/^\//, '');
      const targetDir = path.join(distPath, cleanRoute);
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), prerendered);
      // Also generate {cleanRoute}.html so Vercel matches both /route and /route/
      fs.writeFileSync(path.join(distPath, `${cleanRoute}.html`), prerendered);
    }
  }

  // 404 page in dist
  const notFoundTarget = path.join(distPath, '404.html');
  const notFoundMeta = routeMetadata['/404'];
  const notFoundTags = [
    `<title>${notFoundMeta.title}</title>`,
    `<meta name="description" content="${notFoundMeta.description}" />`,
    `<meta name="robots" content="noindex, nofollow, noarchive" />`,
  ].join('\n    ');
  const prerendered404 = baseHtml.replace(/<title>.*?<\/title>/, '').replace(/<\/head>/, `    ${notFoundTags}\n  </head>`);
  fs.writeFileSync(notFoundTarget, prerendered404);

  console.log('Build-time static HTML prerendering completed successfully.');
}
