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
      {!standalone && navigation}
      <main className="flex-1">{children}</main>
      {!standalone && footer}
    </>
  );
}
