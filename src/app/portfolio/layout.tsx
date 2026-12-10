import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Portfolio | Agile Lens',
  description: 'Immersive technology projects across architecture, entertainment, and beyond.',
};

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return children;
}
