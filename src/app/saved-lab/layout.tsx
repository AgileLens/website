import Link from 'next/link';
import type { ReactNode } from 'react';
import { SavedLabLink } from './_components';

export default function SavedLabLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="mb-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-b border-border pb-6">
        <Link href="/saved-lab" className="text-sm font-bold tracking-wide text-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-pink" aria-hidden="true" />
          Saved Lab
        </Link>
        <nav aria-label="Saved Lab" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <SavedLabLink href="/saved-lab">Overview</SavedLabLink>
          <SavedLabLink href="/saved-lab/privacy">Privacy</SavedLabLink>
          <SavedLabLink href="/saved-lab/terms">Terms</SavedLabLink>
        </nav>
      </div>

      <article>{children}</article>

      <div className="mt-14 flex flex-col gap-4 border-t border-border pt-6 text-sm leading-6 text-muted sm:flex-row sm:justify-between">
        <p>Questions or privacy requests? <SavedLabLink href="mailto:alex@agilelens.com">Contact Alex</SavedLabLink></p>
        <SavedLabLink href="https://security.google.com/settings/security/permissions">Manage Google access</SavedLabLink>
      </div>
    </div>
  );
}
