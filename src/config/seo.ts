export const SCHOOL = {
  name: 'APS&C Garrison Academy Kharian',
  shortName: 'APS Kharian',
  alternateNames: ['APS&C Kharian', 'APSACS Kharian', 'Garrison Academy Kharian'],
  phone: '+92 53 9240263',
  phoneHref: 'tel:+92539240263',
  email: 'info@aps.edu.pk',
  address: 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan',
  social: {
    facebook: 'https://www.facebook.com/apsacgakcampusofficial',
    twitter: 'https://twitter.com/APSKharian',
    instagram: 'https://www.instagram.com/garrisonacademy_gak_official',
  },
} as const;

export const DEFAULT_DESCRIPTION =
  'Official information for APS&C Garrison Academy Kharian, including academics, admissions, news, faculty, gallery and contact details.';

export const PUBLIC_ROUTES: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'APS&C Garrison Academy Kharian',
    description: 'Explore APS&C Garrison Academy Kharian, academics, admissions, campus updates, faculty information and contact details.',
  },
  '/about': {
    title: 'About APS Kharian | Garrison Academy Kharian',
    description: 'Learn about APS&C Garrison Academy Kharian, its educational approach, values and institutional community.',
  },
  '/admissions': {
    title: 'Admissions | APS Kharian',
    description: 'View admissions information, requirements and contact guidance for APS&C Garrison Academy Kharian.',
  },
  '/news': {
    title: 'News & Events | APS Kharian',
    description: 'Read school news, announcements and event updates from APS&C Garrison Academy Kharian.',
  },
  '/teachers': {
    title: 'Faculty & Teachers | APS Kharian',
    description: 'Explore available faculty and teacher information for APS&C Garrison Academy Kharian.',
  },
  '/gallery': {
    title: 'School Gallery | APS Kharian',
    description: 'Browse campus activities, events and school life from APS&C Garrison Academy Kharian.',
  },
  '/contact': {
    title: 'Contact APS Kharian | Phone & Location',
    description: 'Contact APS&C Garrison Academy Kharian for school, admissions and general enquiries.',
  },
  '/portal': {
    title: 'Community Portal | APS Kharian',
    description: 'Access the APS Kharian community portal and available school community features.',
  },
};

export const PRIVATE_ROUTES = ['/auth', '/signin', '/signup', '/forgot-password', '/dashboard'];

export function siteOrigin(): string {
  const configured = import.meta.env.VITE_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  if (typeof window !== 'undefined') return window.location.origin.replace(/\/$/, '');
  return '';
}
