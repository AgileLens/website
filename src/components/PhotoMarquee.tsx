'use client';

import { useEffect, useRef, useState } from 'react';
import Lightbox from '@/components/Lightbox';
import SmartImage from '@/components/SmartImage';
import { useReducedMotion } from '@/lib/use-reduced-motion';

interface PhotoMarqueeProps {
  images: string[];
  // Seconds for the auto-scroll baseline to traverse one full set of photos.
  // Longer = slower default scroll. Hovering near the left/right edge
  // overrides this and accelerates up to maxPhotosPerSecond.
  duration?: number;
  // Tailwind height utility, e.g. 'h-56' for 224px.
  height?: string;
  // Photo card width (4:3 from height by default).
  cardWidthClass?: string;
  // Top scroll-speed when cursor is at the very edge (in photos/sec).
  maxPhotosPerSecond?: number;
  // Width of the edge-scroll zones, as a fraction of the container width
  // (each side). Middle zone (1 - 2*edgeFraction) keeps the click-to-zoom
  // behavior. Default: 0.2 → 20% on each side, 60% middle.
  edgeFraction?: number;
}

type Zone = 'left' | 'middle' | 'right' | 'none';

export default function PhotoMarquee({
  images,
  duration = 90,
  height = 'h-56 md:h-64',
  cardWidthClass = 'w-[298px] md:w-[341px]',
  maxPhotosPerSecond = 5,
  edgeFraction = 0.2,
}: PhotoMarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const mouseXRef = useRef<number | null>(null);
  const [zone, setZone] = useState<Zone>('none');
  const [lightbox, setLightbox] = useState<number | null>(null);

  // Render twice for seamless infinite loop
  const doubled = [...images, ...images];

  // Auto-scrolling stops for visitors who ask for reduced motion, who press
  // pause, and while the lightbox is open.
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const stoppedRef = useRef(false);
  useEffect(() => {
    stoppedRef.current = paused || reducedMotion || lightbox !== null;
  }, [paused, reducedMotion, lightbox]);

  // rAF-driven scroll loop. Speed depends on mouse position over the container.
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts;

      const container = containerRef.current;
      const track = trackRef.current;
      if (container && track) {
        const containerW = container.clientWidth;
        // The flex track has a gap between copies but no trailing gap.
        const firstCopy = track.children[0] as HTMLElement | undefined;
        const secondCopy = track.children[images.length] as HTMLElement | undefined;
        const halfW = firstCopy && secondCopy ? secondCopy.offsetLeft - firstCopy.offsetLeft : 0;
        // One photo's effective width (including gap) = halfW / image count.
        const photoStride = halfW > 0 && images.length > 0 ? halfW / images.length : 0;
        const baseSpeed = halfW > 0 && !stoppedRef.current ? halfW / Math.max(duration, 0.0001) : 0; // px/sec, positive
        const maxSpeedAbs = photoStride * maxPhotosPerSecond; // px/sec, positive

        let signedSpeed = -baseSpeed; // default: scroll forward (track moves left)
        let nextZone: Zone = 'none';

        const mx = mouseXRef.current;
        if (mx !== null && containerW > 0) {
          const p = mx / containerW;
          if (p < edgeFraction) {
            // Left edge: scroll backward (track moves right) — older photos return.
            const intensity = 1 - p / edgeFraction; // 0 at boundary, 1 at very left
            signedSpeed = baseSpeed + (maxSpeedAbs - baseSpeed) * intensity;
            nextZone = 'left';
          } else if (p > 1 - edgeFraction) {
            // Right edge: scroll forward faster.
            const intensity = (p - (1 - edgeFraction)) / edgeFraction; // 0 at boundary, 1 at very right
            signedSpeed = -(baseSpeed + (maxSpeedAbs - baseSpeed) * intensity);
            nextZone = 'right';
          } else {
            // Middle zone: paused (preserves the original hover-to-pause feel).
            signedSpeed = 0;
            nextZone = 'middle';
          }
        }

        if (halfW > 0) {
          offsetRef.current += signedSpeed * dt;
          // Wrap to maintain seamless loop in both directions.
          if (offsetRef.current <= -halfW) offsetRef.current += halfW;
          if (offsetRef.current > 0) offsetRef.current -= halfW;
          track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }

        setZone((curr) => (curr !== nextZone ? nextZone : curr));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [images.length, duration, maxPhotosPerSecond, edgeFraction]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseXRef.current = e.clientX - rect.left;
  };

  const handleMouseLeave = () => {
    mouseXRef.current = null;
  };

  // Click only opens lightbox in the middle zone (or on touch / no-mouse devices).
  const handleCardClick = (idx: number) => {
    const mx = mouseXRef.current;
    const containerW = containerRef.current?.clientWidth ?? 0;
    if (mx === null || containerW === 0) {
      setLightbox(idx);
      return;
    }
    const p = mx / containerW;
    if (p >= edgeFraction && p <= 1 - edgeFraction) {
      setLightbox(idx);
    }
  };

  const containerCursor =
    zone === 'left' ? 'w-resize' : zone === 'right' ? 'e-resize' : zone === 'middle' ? 'zoom-in' : 'default';

  return (
    <>
      <div
        ref={containerRef}
        className="marquee-container w-full select-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ cursor: containerCursor }}
        role="group"
        aria-label="Event photo carousel"
        // Keyboard focus would otherwise chase a moving target.
        onFocus={() => { stoppedRef.current = true; }}
        onBlur={() => { stoppedRef.current = paused || reducedMotion; }}
      >
        <div
          ref={trackRef}
          className="flex gap-3 md:gap-4"
          style={{ width: 'max-content', willChange: 'transform' }}
        >
          {doubled.map((src, i) => {
            const realIndex = i % images.length;
            return (
              <button
                key={`${src}-${i}`}
                type="button"
                // The second copy only exists to make the loop seamless.
                aria-hidden={i >= images.length || undefined}
                tabIndex={i >= images.length ? -1 : undefined}
                onClick={() => handleCardClick(realIndex)}
                className={`flex-none ${height} ${cardWidthClass} rounded-xl overflow-hidden border border-border bg-surface transition-transform duration-200 hover:scale-[1.02] hover:border-pink/50`}
                style={{ cursor: 'inherit' }}
                aria-label={`Event photo ${realIndex + 1}`}
              >
                <SmartImage
                  src={src}
                  alt=""
                  sizes="341px"
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none"
                />
              </button>
            );
          })}
        </div>
      </div>

      {!reducedMotion && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setPaused(p => !p)}
            className="px-4 py-2 rounded-full border border-border text-xs text-muted hover:text-text hover:border-pink/60"
          >
            {paused ? 'Play carousel' : 'Pause carousel'}
          </button>
        </div>
      )}

      {lightbox !== null && (
        <Lightbox
          images={images}
          index={lightbox}
          label="Event photos"
          onMove={step => setLightbox(i => i === null ? null : (i + step + images.length) % images.length)}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}
