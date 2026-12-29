'use client';

import { useState } from 'react';
import Lightbox from '@/components/Lightbox';
import LoopVideo from '@/components/LoopVideo';
import SmartImage from '@/components/SmartImage';
import { mediaInfo, mediaUrl } from '@/lib/media';

interface ImageGalleryProps {
  images: string[];
  projectName: string;
  captions?: Record<string, string>;
}

const zoom = 'w-full h-full object-cover transition-transform duration-300 hover:scale-105';

export default function ImageGallery({ images, projectName, captions }: ImageGalleryProps) {
  const [open, setOpen] = useState<number | null>(null);

  if (!images || images.length === 0) {
    return (
      <div className="w-full aspect-video rounded-xl overflow-hidden border border-border">
        <div className="w-full h-full bg-gradient-to-br from-pink/10 to-purple/10 flex items-center justify-center">
          <span className="text-white/30 text-sm font-medium tracking-wider uppercase">{projectName}</span>
        </div>
      </div>
    );
  }

  const media = (src: string, alt: string, sizes: string, priority = false) => {
    const video = mediaInfo(src)?.video;
    return video
      ? <LoopVideo src={video} poster={mediaUrl(src, 640)} label={alt} className={zoom} />
      : <SmartImage src={src} alt={alt} sizes={sizes} priority={priority} className={zoom} />;
  };

  return (
    <>
      <figure>
        <button type="button" aria-label={`Open ${projectName} gallery`}
          className="block w-full aspect-video rounded-xl overflow-hidden border border-border cursor-pointer"
          onClick={() => setOpen(0)}
        >
          {media(images[0], projectName, '(min-width: 1024px) 800px, 95vw', true)}
        </button>
        {captions?.[images[0]] && (
          <figcaption className="mt-2 text-sm text-muted">{captions[images[0]]}</figcaption>
        )}
      </figure>

      {images.length > 1 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
          {images.slice(1).map((img, i) => (
            <figure key={img}>
              <button type="button"
                aria-label={`View ${projectName} image ${i + 2}`}
                className="block w-full aspect-video rounded-lg overflow-hidden border border-border cursor-pointer"
                onClick={() => setOpen(i + 1)}
              >
                {media(img, `${projectName} - image ${i + 2}`, '(min-width: 768px) 200px, 45vw')}
              </button>
              {captions?.[img] && (
                <figcaption className="mt-2 text-sm text-muted">{captions[img]}</figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {open !== null && (
        <Lightbox
          images={images}
          index={open}
          label={projectName}
          caption={captions?.[images[open]]}
          onMove={step => setOpen(i => i === null ? null : (i + step + images.length) % images.length)}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
