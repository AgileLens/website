import type { Metadata } from 'next';
import { SavedLabLink } from './_components';

export const metadata: Metadata = {
  title: 'Saved Lab YouTube | Agile Lens',
  description: 'A personal research tool for turning saved YouTube videos into research references and small experiments. Learn about its access and data practices.',
};

export default function SavedLabPage() {
  return (
    <>
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted">Personal research</p>
      <h1 className="mb-7 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">Saved Lab YouTube</h1>
      <p className="max-w-2xl text-xl leading-9 text-text/90 sm:text-2xl sm:leading-10">
        Saved Lab YouTube is a personal research tool operated by Alex Coulombe at Agile Lens.
        It helps turn saved videos into research references and small experiments.
      </p>

      <div className="mt-10 space-y-7 text-base leading-8 text-text/80">
        <p>
          With the owner&apos;s permission, the tool uses YouTube API Services to read the @ibrews
          channel&apos;s liked videos and its <strong className="font-semibold text-text">Deep Dive</strong> playlist.
          Likes become review suggestions; videos selected for Deep Dive enter a closer research
          queue. Optional analysis can produce summaries and research notes for the owner.
        </p>
        <div className="border-l-2 border-pink bg-surface px-6 py-5">
          <p>
            The tool requests only the YouTube read-only permission,{' '}
            <code className="break-all rounded bg-dark-grey px-1.5 py-0.5 text-sm text-text">youtube.readonly</code>.
            It reads account and video information; it cannot change likes, playlists or videos
            through that permission. There is no public signup or paid subscription.
          </p>
        </div>
        <p>
          This site explains the tool and its data practices. The research collection is kept
          in the owner&apos;s research systems and is not displayed on this site.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4 text-base font-medium">
        <SavedLabLink href="/saved-lab/privacy">Read the privacy notice</SavedLabLink>
        <SavedLabLink href="/saved-lab/terms">Read the terms</SavedLabLink>
      </div>
    </>
  );
}
