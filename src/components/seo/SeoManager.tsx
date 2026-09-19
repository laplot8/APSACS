import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AUTH_ROUTE_CONFIGS,
  DEFAULT_DESCRIPTION,
  PRIVATE_ROUTES,
  PUBLIC_ROUTES,
  SCHOOL,
  siteOrigin,
} from '@/config/seo';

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

const cleanPath = (pathname: string) => (pathname !== '/' ? pathname.replace(/\/+$/, '') : '/');

export default function SeoManager() {
  const location = useLocation();

  useEffect(() => {
    const path = cleanPath(location.pathname);
    const isPrivate = PRIVATE_ROUTES.some((route) => path === route || path.startsWith(`${route}/`));
    const publicConfig = PUBLIC_ROUTES[path];
    const authConfig = AUTH_ROUTE_CONFIGS[path];

    const title = publicConfig?.title || authConfig?.title || `Page | ${SCHOOL.shortName}`;
    const description = publicConfig?.description || authConfig?.description || DEFAULT_DESCRIPTION;

    const origin = siteOrigin();
    const canonical = `${origin}${path === '/' ? '/' : path}`;
    const socialImage = `${origin}/social-preview.jpg`;

    document.title = title;
    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: isPrivate ? 'noindex, nofollow, noarchive' : 'index, follow, max-image-preview:large',
    });

    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SCHOOL.name });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: socialImage });
    upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: `${SCHOOL.name} Social Banner` });

    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: socialImage });

    if (!isPrivate) {
      upsertLink('canonical', canonical);
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
    }

    document.getElementById('aps-structured-data')?.remove();

    if (!isPrivate) {
      const graph: any[] = [
        {
          '@type': ['School', 'EducationalOrganization'],
          '@id': `${origin}/#school`,
          name: SCHOOL.name,
          alternateName: SCHOOL.alternateNames,
          url: origin,
          telephone: SCHOOL.phone,
          email: SCHOOL.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Quaid-e-Azam Avenue',
            addressLocality: 'Kharian Cantt',
            addressRegion: 'Punjab',
            postalCode: '50070',
            addressCountry: 'PK',
          },
          sameAs: Object.values(SCHOOL.social),
        },
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          url: origin,
          name: SCHOOL.name,
        },
        {
          '@type': publicConfig?.schemaType || 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: title,
          description: description,
          isPartOf: { '@id': `${origin}/#website` },
        },
      ];

      if (publicConfig?.breadcrumbs && publicConfig.breadcrumbs.length > 0) {
        graph.push({
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: publicConfig.breadcrumbs.map((bc, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: bc.name,
            item: `${origin}${bc.item}`,
          })),
        });
      }

      const schema = document.createElement('script');
      schema.id = 'aps-structured-data';
      schema.type = 'application/ld+json';
      schema.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      });
      document.head.appendChild(schema);
    }
  }, [location.pathname]);

  return null;
}
