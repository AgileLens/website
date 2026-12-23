import { isListed, projectHref, projectYears, projects } from '../data/projects.ts';
import { products } from '../data/products.ts';
import { team } from '../data/team.ts';
import { buildIndex, type SearchDoc, type SearchIndex } from './search.ts';
import { slugId } from './slug.ts';

const pages: SearchDoc[] = [
  { group: 'Page', title: 'Home', href: '/', fields: [] },
  { group: 'Page', title: 'Portfolio', href: '/portfolio', fields: [{ text: 'projects work case studies', weight: 4 }] },
  { group: 'Page', title: 'Unreal NYC', href: '/unrealnyc', fields: [{ text: 'community meetups events Unreal Engine', weight: 4 }] },
  { group: 'Page', title: 'Team', href: '/team', fields: [{ text: 'people staff founders', weight: 4 }] },
  { group: 'Page', title: 'Presentations', href: '/presentations', fields: [{ text: 'talks decks conferences', weight: 4 }] },
  { group: 'Page', title: 'Contact', href: '/contact', fields: [{ text: 'email phone address hire inquiry newsletter', weight: 4 }] },
];

export function projectDocs(): SearchDoc[] {
  return projects.filter(isListed).map(p => ({
    group: 'Project',
    title: p.name,
    href: projectHref(p),
    subtitle: [p.category1, projectYears(p)].filter(Boolean).join(' • '),
    image: p.image,
    boost: p.featured ? 2 : 0,
    fields: [
      { text: p.clients, weight: 6, label: 'Client' },
      { text: [p.category1, p.category2].filter(Boolean).join(', '), weight: 5, label: 'Category' },
      { text: p.tech, weight: 4, label: 'Tech' },
      { text: [p.platform, p.steamUrl ? 'Steam' : ''].filter(Boolean).join(', '), weight: 4, label: 'Platform' },
      { text: p.overview, weight: 3 },
      { text: `${p.yearStarted} ${p.yearCompleted}`.trim(), weight: 3, label: 'Year' },
      { text: p.awards, weight: 3, label: 'Awards' },
      { text: p.description, weight: 1.5 },
      { text: p.credits, weight: 1.5, label: 'Credits' },
      { text: p.press.replace(/\]\([^)]*\)/g, '').replace(/\[|https?:\S+/g, ''), weight: 1, label: 'Press' },
    ],
  }));
}

export function siteDocs(): SearchDoc[] {
  const docs: SearchDoc[] = [
    ...projectDocs(),
    ...products.map((p): SearchDoc => ({
      group: 'Product',
      title: p.name,
      href: `/products/${p.slug}`,
      subtitle: p.group,
      image: p.image,
      fields: [
        { text: p.group, weight: 5 },
        { text: p.description, weight: 3 },
        { text: [p.longDescription, ...p.features].join('\n'), weight: 1.5 },
      ],
    })),
    ...team.map((t): SearchDoc => ({
      group: 'Team',
      title: t.name,
      href: `/team#${slugId(t.name)}`,
      subtitle: t.role,
      image: t.photo,
      fields: [{ text: t.role, weight: 5 }, { text: t.bio, weight: 1 }],
    })),
  ];
  // A project with its own landing page (Unreal NYC) is listed once.
  return [...docs, ...pages.filter(page => !docs.some(d => d.href === page.href))];
}

let cached: SearchIndex | undefined;
export function siteIndex(): SearchIndex {
  return cached ??= buildIndex(siteDocs());
}
