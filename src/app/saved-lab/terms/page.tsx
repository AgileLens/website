import type { Metadata } from 'next';
import { SavedLabLink } from '../_components';

export const metadata: Metadata = {
  title: 'Saved Lab YouTube Terms | Agile Lens',
  description: 'Terms for the restricted Saved Lab YouTube pilot, including authorized access to its private metadata collection and links to YouTube terms.',
};

export default function SavedLabTermsPage() {
  return (
    <>
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted">Terms of use</p>
      <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Saved Lab YouTube terms</h1>
      <p className="mt-6 text-sm leading-7 text-muted">Draft reviewed: <time dateTime="2026-11-03">2026-11-03</time>.</p>

      <div className="mt-12 space-y-7 text-base leading-8 text-text/80">
        <p>
          Saved Lab YouTube is operated by Alex Coulombe at Agile Lens for the account owner&apos;s
          personal and internal research. It has no public signup, payment or subscription. The
          current pilot is restricted to the owner&apos;s @ibrews channel and its private metadata collection.
        </p>
        <p>
          Use the tool only with an account you own or are authorized to access, and only for research
          you are permitted to conduct. Read and accept the{' '}
          <SavedLabLink href="/saved-lab/privacy">privacy notice</SavedLabLink> before connecting the account.
        </p>
        <p>
          Saved Lab YouTube uses YouTube API Services. By using it, you also agree to the{' '}
          <SavedLabLink href="https://www.youtube.com/t/terms">YouTube Terms of Service</SavedLabLink>.
          The integration is governed by the{' '}
          <SavedLabLink href="https://developers.google.com/youtube/terms/api-services-terms-of-service">YouTube API Services Terms of Service</SavedLabLink>.
        </p>
        <p>
          The reference snapshot may be incomplete or become outdated. Check YouTube for the
          current source information. Availability, complete collection coverage and uninterrupted
          operation are not guaranteed. Features may change or stop.
        </p>
        <p>Questions: <SavedLabLink href="mailto:alex@agilelens.com">alex@agilelens.com</SavedLabLink>.</p>
      </div>
    </>
  );
}
