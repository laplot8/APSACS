export const PRODUCTION_ORIGIN = 'https://apsacsgak.vercel.app';

export const SCHOOL = {
  name: 'APS&C Garrison Academy Kharian',
  shortName: 'APS Kharian',
  alternateNames: ['APS&C Kharian', 'APSACS Kharian', 'Garrison Academy Kharian', 'APS&C Garrison Academy Kharian Cantt'],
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
  'Official website for APS&C Garrison Academy Kharian (GAK). Explore academic programs, admissions criteria, campus news, faculty directory, gallery, and contact information.';

export interface RouteSeoConfig {
  title: string;
  description: string;
  breadcrumbs?: Array<{ name: string; item: string }>;
  schemaType?: string;
}

export const PUBLIC_ROUTES: Record<string, RouteSeoConfig> = {
  '/': {
    title: 'APS&C Garrison Academy Kharian | Official Website',
    description: 'Welcome to APS&C Garrison Academy Kharian (GAK). Discover our academic programs, admissions process, campus news, faculty, and student achievements under the APSACS system.',
    schemaType: 'EducationalOrganization',
  },
  '/about': {
    title: 'About APS Kharian | Garrison Academy Kharian',
    description: 'Learn about the history, educational philosophy, leadership, campus facilities, and academic excellence of APS&C Garrison Academy Kharian.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'About Us', item: '/about' },
    ],
    schemaType: 'EducationalOrganization',
  },
  '/admissions': {
    title: 'Admissions | APS&C Garrison Academy Kharian',
    description: 'Find admission guidelines, eligibility criteria, application process, required documents, and fee details for APS&C Garrison Academy Kharian.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Admissions', item: '/admissions' },
    ],
    schemaType: 'WebPage',
  },
  '/news': {
    title: 'News & Events | APS&C Garrison Academy Kharian',
    description: 'Stay updated with the latest school news, upcoming academic events, sports galas, and parent-teacher meeting announcements at APS Kharian.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'News & Events', item: '/news' },
    ],
    schemaType: 'CollectionPage',
  },
  '/teachers': {
    title: 'Faculty & Staff | APS&C Garrison Academy Kharian',
    description: 'Meet the dedicated teaching staff, department heads, and educational leadership team at APS&C Garrison Academy Kharian.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Faculty & Teachers', item: '/teachers' },
    ],
    schemaType: 'WebPage',
  },
  '/gallery': {
    title: 'School Photo & Video Gallery | APS Kharian',
    description: 'Browse photos and media highlighting campus life, sports events, science exhibitions, and co-curricular activities at APS&C Garrison Academy Kharian.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Gallery', item: '/gallery' },
    ],
    schemaType: 'ImageGallery',
  },
  '/contact': {
    title: 'Contact APS Kharian | Phone, Email & Location',
    description: 'Contact APS&C Garrison Academy Kharian. Phone: +92 53 9240263. Address: Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Contact Us', item: '/contact' },
    ],
    schemaType: 'ContactPage',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | APS&C Garrison Academy Kharian',
    description: 'Read the official Privacy Policy of APS&C Garrison Academy Kharian regarding data protection, student records, and portal security.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Privacy Policy', item: '/privacy-policy' },
    ],
    schemaType: 'WebPage',
  },
  '/terms-and-conditions': {
    title: 'Terms and Conditions | APS&C Garrison Academy Kharian',
    description: 'Review the terms of use and institutional policies governing the official website and portal of APS&C Garrison Academy Kharian.',
    breadcrumbs: [
      { name: 'Home', item: '/' },
      { name: 'Terms and Conditions', item: '/terms-and-conditions' },
    ],
    schemaType: 'WebPage',
  },
};

export const PRIVATE_ROUTES = ['/auth', '/signin', '/signup', '/forgot-password', '/dashboard', '/portal'];

export const AUTH_ROUTE_CONFIGS: Record<string, { title: string; description: string }> = {
  '/auth': {
    title: 'Sign In & Portal Access | APS Kharian',
    description: 'Authentication portal for students, faculty, and staff of APS&C Garrison Academy Kharian.',
  },
  '/signin': {
    title: 'Sign In | APS Kharian Portal',
    description: 'Sign in to access your APS&C Garrison Academy Kharian account.',
  },
  '/signup': {
    title: 'Sign Up | APS Kharian Portal',
    description: 'Create an account for the APS&C Garrison Academy Kharian portal.',
  },
  '/forgot-password': {
    title: 'Forgot Password | APS Kharian Portal',
    description: 'Reset your password for the APS&C Garrison Academy Kharian account.',
  },
  '/dashboard': {
    title: 'User Dashboard | APS Kharian Portal',
    description: 'Private dashboard for authorized users of APS&C Garrison Academy Kharian.',
  },
  '/portal': {
    title: 'Community Portal | APS Kharian',
    description: 'Community portal overview for APS&C Garrison Academy Kharian.',
  },
};

export function siteOrigin(): string {
  const configured = typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  if (typeof window !== 'undefined' && window.location.origin) return window.location.origin.replace(/\/$/, '');
  return PRODUCTION_ORIGIN;
}
