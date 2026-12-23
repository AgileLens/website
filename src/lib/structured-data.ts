import type { Project } from '../data/projects.ts';
import { siteOrigin } from './project-content.ts';

const absolute = (path: string) => new URL(path, siteOrigin).href;
const organizationId = `${siteOrigin}/#organization`;

export const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': organizationId,
  name: 'Agile Lens',
  alternateName: 'Agile Lens: Immersive Design',
  url: siteOrigin,
  logo: absolute('/logos/Icon.svg'),
  foundingDate: '2014',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '22 West 19th Street, 6th Floor',
    addressLocality: 'New York',
    addressRegion: 'NY',
    postalCode: '10011',
    addressCountry: 'US',
  },
  sameAs: [
    'https://x.com/AgileLens',
    'https://www.facebook.com/agilelens/',
    'https://www.instagram.com/agilelens/',
    'https://www.linkedin.com/company/agilelens',
  ],
};

export function projectStructuredData(project: Project) {
  const url = absolute(`/portfolio/${project.slug}`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        name: project.name,
        url,
        description: project.overview || undefined,
        image: project.image ? absolute(project.image) : undefined,
        dateCreated: project.yearStarted || project.yearCompleted || undefined,
        creator: { '@id': organizationId, '@type': 'Organization', name: 'Agile Lens' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Portfolio', item: absolute('/portfolio') },
          { '@type': 'ListItem', position: 2, name: project.name, item: url },
        ],
      },
    ],
  };
}
