'use client';

import { useEffect, useRef } from 'react';
import { bindLightbox } from '@/lib/lightbox';
import { mediaInfo, mediaUrl } from '@/lib/media';

/** Full-screen viewer in a modal <dialog>: focus stays inside and returns on close. */
export default function Lightbox({ images, index, label, caption, onMove, onClose }: {
  images: string[];
  index: number;
  label: string;
  caption?: string;
  onMove: (step: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);
  const handlers = useRef({ onMove, onClose });

  useEffect(() => { handlers.current = { onMove, onClose }; });

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    const unbind = bindLightbox(document, () => handlers.current.onClose(), step => handlers.current.onMove(step));
    return () => {
      unbind();
      dialog?.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  const src = images[index];
  const video = mediaInfo(src)?.video;
  const alt = `${label} - image ${index + 1} of ${images.length}`;
  const fit = `max-w-[92vw] w-auto h-auto object-contain rounded-lg ${caption ? 'max-h-[75vh]' : 'max-h-[85vh]'}`;
  const arrow = 'absolute top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-surface/80 border border-border text-white text-2xl flex items-center justify-center hover:border-pink';

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${label} gallery`}
      className="lightbox"
      onClick={onClose}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onPointerDown={e => { swipeStart.current = e.pointerType === 'mouse' ? null : e.clientX; }}
      onPointerUp={e => {
        if (swipeStart.current === null) return;
        const distance = e.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(distance) > 50 && images.length > 1) onMove(distance < 0 ? 1 : -1);
      }}
    >
      <button type="button" onClick={onClose} aria-label="Close lightbox"
        className="absolute top-4 right-4 w-11 h-11 rounded-full bg-surface/80 border border-border text-white text-2xl flex items-center justify-center hover:border-pink z-10">
        &times;
      </button>
      <figure className="flex flex-col items-center" onClick={e => e.stopPropagation()}>
        {video ? (
          <video key={video} src={video} poster={mediaUrl(src, 2000)} controls autoPlay muted loop playsInline aria-label={alt} className={`${fit} min-w-[min(92vw,640px)]`} />
        ) : (
          // Animated GIFs without a video version keep the original file so they still move.
          <img key={src} src={/\.gif$/i.test(src) ? src : mediaUrl(src, 2000)} alt={alt} className={fit} />
        )}
        {caption && <figcaption className="px-8 pt-3 text-center text-sm text-white">{caption}</figcaption>}
      </figure>
      {images.length > 1 && (
        <>
          <button type="button" aria-label="Previous image" className={`${arrow} left-2 md:left-6`}
            onClick={e => { e.stopPropagation(); onMove(-1); }}>&lsaquo;</button>
          <button type="button" aria-label="Next image" className={`${arrow} right-2 md:right-6`}
            onClick={e => { e.stopPropagation(); onMove(1); }}>&rsaquo;</button>
          <p aria-live="polite" className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">
            {index + 1} / {images.length}
          </p>
        </>
      )}
    </dialog>
  );
}
