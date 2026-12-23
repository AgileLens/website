'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/lib/use-reduced-motion';

/** A silent looping clip that only downloads and plays while it is on screen. */
export default function LoopVideo({ src, poster, label, className = '' }: {
  src: string;
  poster?: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (still) {
      video.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [still]);

  return (
    <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-label={label} className={className} />
  );
}
