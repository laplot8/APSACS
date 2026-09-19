import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_DESCRIPTION, PRIVATE_ROUTES, PUBLIC_ROUTES, SCHOOL, siteOrigin } from '@/config/seo';

const upsertMeta = (selector: string, attrs: Record<string, string>) => {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attrs).forEach(([key, value]) => element!.setAttribute(key, value));
};

const upsertLink = (rel: string, href: string) => {
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
};

const cleanPath = (pathname: string) => pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

export default function SeoManager() {
  const location = useLocation();

  useEffect(() => {
    const path = cleanPath(location.pathname);
    const isPrivate = PRIVATE_ROUTES.some((route) => path === route || path.startsWith(`${route}/`));
    const page = PUBLIC_ROUTES[path] ?? {
      title: `Page | ${SCHOOL.shortName}`,
      description: DEFAULT_DESCRIPTION,
    };
    const origin = siteOrigin();
    const canonical = origin ? `${origin}${path === '/' ? '/' : path}` : path;
    const socialImage = origin ? `${origin}/social-preview.jpg` : '/social-preview.jpg';

    document.title = page.title;
    upsertMeta('meta[name="description"]', { name: 'description', content: page.description });
    upsertMeta('meta[name="robots"]', { name: 'robots', content: isPrivate ? 'noindex, nofollow, noarchive' : 'index, follow, max-image-preview:large' });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: page.title });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: page.description });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SCHOOL.name });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: socialImage });
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: page.title });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: page.description });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: socialImage });
    if (!isPrivate) upsertLink('canonical', canonical);
    else document.head.querySelector('link[rel="canonical"]')?.remove();

    document.getElementById('aps-structured-data')?.remove();
    if (!isPrivate) {
      const schema = document.createElement('script');
      schema.id = 'aps-structured-data';
      schema.type = 'application/ld+json';
      schema.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': ['School', 'EducationalOrganization'],
            '@id': origin ? `${origin}/#school` : '#school',
            name: SCHOOL.name,
            alternateName: SCHOOL.alternateNames,
            url: origin || undefined,
            telephone: SCHOOL.phone,
            email: SCHOOL.email,
            address: { '@type': 'PostalAddress', streetAddress: 'Quaid-e-Azam Avenue', addressLocality: 'Kharian Cantt', addressRegion: 'Punjab', postalCode: '50070', addressCountry: 'PK' },
            sameAs: Object.values(SCHOOL.social),
          },
          {
            '@type': 'WebSite',
            '@id': origin ? `${origin}/#website` : '#website',
            url: origin || undefined,
            name: SCHOOL.name,
          },
          {
            '@type': 'WebPage',
            '@id': `${canonical}#webpage`,
            url: canonical,
            name: page.title,
            description: page.description,
            isPartOf: { '@id': origin ? `${origin}/#website` : '#website' },
          },
        ],
      });
      document.head.appendChild(schema);
    }
  }, [location.pathname]);

  return null;
}
