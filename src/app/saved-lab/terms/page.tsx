import type { Metadata } from 'next';
import { SavedLabLink } from '../_components';

export const metadata: Metadata = {
  title: 'Saved Lab YouTube Terms | Agile Lens',
  description: 'Terms for the personal and internal research use of Saved Lab YouTube, including authorized access and links to YouTube terms.',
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
          personal and internal research. It has no public signup, payment or subscription. Only the
          owner and people or agents expressly authorized by the owner may use the research collection.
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
          Research notes and machine-generated summaries may be incomplete or incorrect. Check
          original sources before relying on them. Availability, complete collection coverage and
          uninterrupted operation are not guaranteed. Features may change or stop.
        </p>
        <p>Questions: <SavedLabLink href="mailto:alex@agilelens.com">alex@agilelens.com</SavedLabLink>.</p>
      </div>
    </>
  );
}
