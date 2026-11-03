import type { Metadata } from 'next';
import { PolicySection, SavedLabLink } from '../_components';

export const metadata: Metadata = {
  title: 'Saved Lab YouTube Privacy | Agile Lens',
  description: 'How Saved Lab YouTube accesses, stores and uses research data, including optional analysis, deletion requests and revoking Google access.',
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
            research references from liked videos and the Deep Dive playlist. The only requested Google
            permission is <SavedLabLink href="https://developers.google.com/youtube/data/reference/rest">youtube.readonly</SavedLabLink>.
            Before synchronizing, the collector checks that the authorized channel is @ibrews.
          </p>
        </PolicySection>

        <PolicySection title="Information collected">
          <p>
            The collector retrieves channel and playlist metadata to identify the account and find
            the selected lists. It stores channel ID, handle and title; playlist IDs; video IDs and
            links; list membership and addition dates; video titles, creator/channel names,
            publication dates, durations, description excerpts and links. It also stores
            synchronization times, processing status and research decisions. These records can reveal
            which videos the owner liked or selected for closer reading.
          </p>
        </PolicySection>

        <PolicySection title="Storage and access">
          <p>
            The collector stores records in local files. Records, generated notes and experiment
            references can be copied into Agile Lens&apos;s private shared knowledge base, its
            repository history, fleet checkouts and backups. People and software agents with access
            to those systems can read those records. OAuth client credentials and the refresh token
            are stored separately on the collection host in a file restricted to that host account.
            They are not included in research notes or the public pages.
          </p>
        </PolicySection>

        <PolicySection title="Optional analysis">
          <p>
            A separate brief step can send a video&apos;s title, description, description links and
            available transcript text to Google Gemini to generate a research summary and suggested
            category. Owner-directed research assistants, including OpenAI Codex and Anthropic
            Claude, may also process selected video context and research notes. The owner chooses
            whether to run these analysis steps. Synchronization itself makes no model call. OAuth
            credentials are excluded from the analysis inputs. The selection of a video for analysis
            can itself reveal the owner&apos;s interests.
          </p>
        </PolicySection>

        <PolicySection title="Retention and deletion">
          <p>
            The current tools have no automated expiry or deletion schedule. To request deletion
            of stored YouTube research data, email{' '}
            <SavedLabLink href="mailto:alex@agilelens.com">alex@agilelens.com</SavedLabLink>.
            Deletion is handled manually. Removing a working file does not automatically remove
            copies in repository history, other checkouts or backups. Those copies need separate
            review and handling. Deleting Saved Lab records does not delete or change data held by YouTube.
          </p>
        </PolicySection>

        <PolicySection title="Revoke access">
          <p>
            The owner can revoke Saved Lab YouTube&apos;s access through{' '}
            <SavedLabLink href="https://security.google.com/settings/security/permissions">Google account permissions</SavedLabLink>.
            Revocation stops further authorized access; the current tool does not automatically
            erase previously stored copies. Contact the operator to arrange their removal.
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
