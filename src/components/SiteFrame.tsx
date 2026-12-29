'use client';

import { useSelectedLayoutSegment } from 'next/navigation';
import type { ReactNode } from 'react';

export default function SiteFrame({ children, navigation, footer }: {
  children: ReactNode;
  navigation: ReactNode;
  footer: ReactNode;
}) {
  const standalone = useSelectedLayoutSegment() === '(standalone)';
  return (
    <>
      {!standalone && <a href="#content" className="skip-link">Skip to content</a>}
      {!standalone && navigation}
      <main id="content" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      {!standalone && footer}
    </>
  );
}
