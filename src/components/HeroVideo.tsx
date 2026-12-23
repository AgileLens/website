'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/use-reduced-motion';

/** The home page reel: plays while visible, with a pause control. */
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  // null = no choice yet, so the motion preference decides.
  const [choice, setChoice] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const wanted = choice ?? !reducedMotion;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && wanted) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [wanted]);

  return (
    <div className="relative w-full h-full">
      <video
        ref={ref}
        loop
        muted
        playsInline
        preload="none"
        poster="/home/hero-poster.jpg"
        aria-label="Reel of the Four Seasons virtual reality experience"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="w-full h-full object-cover"
      >
        <source src="/home/hero.mp4" type="video/mp4" />
        <source src="/home/hero.webm" type="video/webm" />
      </video>
      <button
        type="button"
        onClick={() => setChoice(!playing)}
        aria-label={playing ? 'Pause video' : 'Play video'}
        className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center hover:border-pink"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 5l12 7-12 7z" />}
        </svg>
      </button>
    </div>
  );
}
