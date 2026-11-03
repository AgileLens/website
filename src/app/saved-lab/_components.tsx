import Link from 'next/link';
import type { ReactNode } from 'react';

export const textLinkClass =
  'text-text underline decoration-pink/70 underline-offset-4 transition-colors hover:text-pink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink';

export function SavedLabLink({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith('/') ? (
    <Link href={href} className={textLinkClass}>{children}</Link>
  ) : (
    <a href={href} className={textLinkClass}>{children}</a>
  );
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold tracking-tight text-text">{title}</h2>
      <div className="space-y-4 text-base leading-8 text-text/80">{children}</div>
    </section>
  );
}
