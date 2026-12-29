import type { MetadataRoute } from 'next';
import { isListed, projects } from '@/data/projects';
import { products } from '@/data/products';
import { siteOrigin } from '@/lib/project-content';

export const dynamic = 'force-static';

// Only public, linked pages: invitations, sign-up and pilot pages stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/portfolio',
    '/unrealnyc',
    '/team',
    '/contact',
    '/presentations',
    ...products.map(p => `/products/${p.slug}`),
    ...projects.filter(p => isListed(p) && !p.href).map(p => `/portfolio/${p.slug}`),
  ];
  return paths.map(path => ({ url: new URL(path, siteOrigin).href }));
}
