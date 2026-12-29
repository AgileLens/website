import type { Product } from '../data/products';
import type { Project } from '../data/projects';

export const siteOrigin = 'https://www.agilelens.com';

function detailMetadata(path: string, title: string, description: string, image: string) {
  const url = new URL(path, siteOrigin).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: image ? [new URL(image, siteOrigin).href] : [] },
  };
}

export function projectMetadata(project: Project) {
  const description = project.overview || project.description.split('\n')[0] || project.name;
  return detailMetadata(`/portfolio/${project.slug}`, `${project.name} | Agile Lens`, description, project.image);
}

export function productMetadata(product: Product) {
  return detailMetadata(`/products/${product.slug}`, `${product.name} — Agile Lens`, product.description, product.image);
}

export function webUrl(value: string): URL | null {
  if (!/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

export function videoEmbed(value: string) {
  const url = webUrl(value);
  if (!url) return null;
  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname;
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'm.youtube.com') {
    const id = host === 'youtu.be' ? path.slice(1) : path === '/watch'
      ? url.searchParams.get('v') : /^\/(?:embed|shorts)\/([^/]+)$/.exec(path)?.[1];
    if (id && /^[\w-]{11}$/.test(id)) return {
      src: `https://www.youtube.com/embed/${id}`,
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
    };
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = /^\/(?:video\/)?(\d+)\/?$/.exec(path)?.[1];
    if (id) return { src: `https://player.vimeo.com/video/${id}`, allow: 'autoplay; fullscreen; picture-in-picture' };
  }
  if (host === 'drive.google.com') {
    const id = /^\/file\/d\/([\w-]+)(?:\/(?:view|preview))?\/?$/.exec(path)?.[1];
    if (id) return { src: `https://drive.google.com/file/d/${id}/preview`, allow: 'autoplay' };
  }
  return null;
}

export function pressLink(item: string) {
  const markdown = /^\[([^\]]+)\]\((.+)\)$/.exec(item);
  const target = markdown?.[2] ?? item;
  return webUrl(target) ? { label: markdown?.[1] ?? item, url: target } : null;
}
