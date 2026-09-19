import { describe, expect, it } from 'vitest';
import { DEFAULT_DESCRIPTION, PRIVATE_ROUTES, PUBLIC_ROUTES, SCHOOL } from '@/config/seo';

describe('production SEO configuration', () => {
  it('defines unique, non-empty metadata for every public route', () => {
    const pages = Object.values(PUBLIC_ROUTES);
    expect(pages.length).toBeGreaterThan(0);
    expect(new Set(pages.map(page => page.title)).size).toBe(pages.length);
    for (const page of pages) {
      expect(page.title.trim().length).toBeGreaterThan(5);
      expect(page.description.trim().length).toBeGreaterThan(40);
    }
  });

  it('keeps private application routes out of the public metadata map', () => {
    for (const route of PRIVATE_ROUTES) expect(PUBLIC_ROUTES[route]).toBeUndefined();
  });

  it('has complete institution fallback metadata', () => {
    expect(SCHOOL.name).toContain('Kharian');
    expect(SCHOOL.phone).toMatch(/^\+92/);
    expect(SCHOOL.address).toContain('50070');
    expect(DEFAULT_DESCRIPTION.length).toBeGreaterThan(80);
  });
});
