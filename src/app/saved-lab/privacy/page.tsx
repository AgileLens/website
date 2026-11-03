import type { Metadata } from 'next';
import { PolicySection, SavedLabLink } from '../_components';

export const metadata: Metadata = {
  title: 'Saved Lab YouTube Privacy | Agile Lens',
  description: 'How the restricted Saved Lab YouTube pilot accesses and stores its private metadata snapshot, including expiry, deletion requests and revoking Google access.',
};

export default function SavedLabPrivacyPage() {
  return (
    <>
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted">Privacy notice</p>
      <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Saved Lab YouTube privacy</h1>
      <p className="mt-6 text-sm leading-7 text-muted">
        Draft reviewed: <time dateTime="2026-11-03">2026-11-03</time>. Operator and privacy contact:
        Alex Coulombe at Agile Lens, <SavedLabLink href="mailto:alex@agilelens.com">alex@agilelens.com</SavedLabLink>.
      </p>

      <div className="mt-12 space-y-10">
        <PolicySection title="Website visits">
          <p>
            The public Agile Lens website is hosted on Vercel. These informational pages load fonts
            from Fontshare and Google Fonts. Your browser sends requests to these services when it
            loads the page and fonts; those requests may include your IP address and browser request
            information. See <SavedLabLink href="https://vercel.com/legal/privacy-notice">Vercel&apos;s Privacy Notice</SavedLabLink>{' '}
            and <SavedLabLink href="https://policies.google.com/privacy">Google&apos;s Privacy Policy</SavedLabLink>{' '}
            for their information-handling practices.
          </p>
        </PolicySection>

        <PolicySection title="Access and purpose">
          <p>
            Saved Lab YouTube uses YouTube API Services with the owner&apos;s authorization to collect
            a private reference snapshot from liked videos and the playlist titled{' '}
            <strong className="font-semibold text-text">Deep Dive</strong>. This privacy notice
            describes that restricted pilot. The only requested Google permission is{' '}
            <SavedLabLink href="https://developers.google.com/youtube/data/reference/rest">youtube.readonly</SavedLabLink>.
            Before synchronizing, the collector checks that the authorized channel is @ibrews.
          </p>
        </PolicySection>

        <PolicySection title="Information collected">
          <p>
            The collector retrieves channel and playlist metadata to identify the account and find
            the selected lists. It stores channel ID, handle and title; playlist IDs; video IDs and
            links; list membership and addition dates; video titles, creator/channel names,
            publication dates, durations, description excerpts and links. It also stores
            synchronization times and collection status. These records can reveal
            which videos the owner liked or selected for closer reading.
          </p>
        </PolicySection>

        <PolicySection title="Storage and access">
          <p>
            Pilot metadata stays in a private local cache on the collection computer, accessible
            to the owner and expressly authorized operators of that computer. It is not imported
            into the shared knowledge base, repository history or the public website. OAuth client
            credentials and the refresh token are stored separately in a file restricted to the
            collection computer&apos;s operating-system account.
          </p>
        </PolicySection>

        <PolicySection title="Analysis boundary">
          <p>
            This pilot does not retrieve transcripts, create research briefs, feed an experiment
            queue, or send YouTube records or credentials to AI services. Any future YouTube analysis
            feature requires a separate scope review and updated disclosures before it is enabled.
          </p>
        </PolicySection>

        <PolicySection title="Retention and deletion">
          <p>
            Each successful fresh synchronization replaces the previous metadata snapshot. Cached
            metadata expires after 28 days; scheduled maintenance checks for expired data hourly.
            A temporary connection failure can leave an unexpired snapshot available until it is
            replaced or expires.
          </p>
          <p>
            To request deletion, email{' '}
            <SavedLabLink href="mailto:alex@agilelens.com">alex@agilelens.com</SavedLabLink>.
            The operator will delete the pilot&apos;s stored YouTube metadata as soon as possible and
            within seven calendar days. The deletion operation works without a connection to Google
            and disables further collection until the owner authorizes a new connection. Deleting
            Saved Lab records does not delete or change data held by YouTube.
          </p>
        </PolicySection>

        <PolicySection title="Revoke access">
          <p>
            The owner can revoke Saved Lab YouTube&apos;s access through{' '}
            <SavedLabLink href="https://security.google.com/settings/security/permissions">Google account permissions</SavedLabLink>.
            Revocation stops further authorized access. The collector removes the metadata cache
            when Google reports that its authorization is no longer valid. Revocation may not be
            detected immediately; the expiry schedule still applies. Contact the operator to
            request deletion without waiting for the next authorization check.
          </p>
        </PolicySection>

        <PolicySection title="Google’s policies">
          <p>
            Google processes information under its own{' '}
            <SavedLabLink href="https://policies.google.com/privacy">Privacy Policy</SavedLabLink>.
            The relevant developer policies include the{' '}
            <SavedLabLink href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy, including Limited Use</SavedLabLink>{' '}
            and the <SavedLabLink href="https://developers.google.com/youtube/terms/developer-policies">YouTube API Services Developer Policies</SavedLabLink>.
          </p>
        </PolicySection>
      </div>
    </>
  );
}
