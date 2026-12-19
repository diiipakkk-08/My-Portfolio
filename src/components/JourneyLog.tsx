import React, { useEffect, useRef, useState } from 'react';

export interface JourneyEntry {
  heading: string;
  line: string;
}

const DEFAULT_ENTRIES: JourneyEntry[] = [
  {
    heading: 'First Day',
    line: 'Walked into college curious and ready to build.',
  },
  {
    heading: 'Class Rep',
    line: 'Made close friends early and started leading the room.',
  },
  {
    heading: 'First Code',
    line: 'Shipped small tools that solved everyday student friction.',
  },
  {
    heading: 'Rough Patch',
    line: 'Skipped lectures, drifted briefly, then hit reset.',
  },
  {
    heading: 'Campus Market',
    line: 'Built a peer marketplace so nothing useful went wasted.',
  },
  {
    heading: 'LearnOpia',
    line: 'Made distraction-free playlists and an offline attendance tracker.',
  },
  {
    heading: 'Shipping Live',
    line: 'Now building production web apps and mentoring peers.',
  },
];

interface JourneyLogProps {
  entries?: JourneyEntry[];
  id?: string;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

/**
 * Mirrored RIGHT-side scrolling Journey section:
 * - Avatar stays on the LEFT (morphs from the #all-work circular badge into the full
 *   cutout /avatars/journey.png while scrolling through this pinned section).
 * - Vertical line & right-aligned milestones sit cleanly on the RIGHT side.
 * - Generous spacing (29% per step) so milestones breathe clearly on screen.
 */
export const JourneyLog: React.FC<JourneyLogProps> = ({
  entries = DEFAULT_ENTRIES,
  id = 'journey',
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onMq);
    return () => mq.removeEventListener('change', onMq);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(0.5);
      return;
    }

    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const vh = window.innerHeight || 900;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - vh);
      setProgress(clamp(-rect.top / scrollable, 0, 1));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [prefersReducedMotion]);

  const count = entries.length;
  const span = Math.max(count - 1, 1);
  const sectionHeightSv = Math.max(290, 140 + count * 44);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-heading`}
      style={{ minHeight: `${sectionHeightSv}svh` }}
      className="relative w-full bg-[#132E2B] text-[#F7F5EE]"
    >
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between px-5 sm:px-8 md:px-16 py-10 md:py-14 overflow-hidden">
        {/* Heading top-right (mirrors timeline side; leaves LEFT side open for cutout) */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex justify-end">
          <h2
            id={`${id}-heading`}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-right"
          >
            Journey
          </h2>
        </div>

        {/* Mirrored tall fixed-length timeline on RIGHT side */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 flex items-center justify-end">
          <div className="relative w-full max-w-xl h-[70svh] md:h-[74svh] overflow-hidden pl-2 md:pl-8">
            {/* Fixed tall vertical line on RIGHT edge */}
            <div
              aria-hidden="true"
              className="absolute right-2.5 top-2 bottom-2 w-[1.5px] bg-[#F7F5EE]/32"
            />

            {/* Soft top & bottom fade masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#132E2B] to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#132E2B] to-transparent z-10"
            />

            {entries.map((entry, idx) => {
              // Increased vertical gap (29% per step) so entries breathe cleanly
              const stepPct = 29;
              const centerOffset = (idx - progress * span) * stepPct;
              const rel = 50 + centerOffset;
              const distFromCenter = Math.abs(rel - 50) / 50;
              const focus = prefersReducedMotion ? 1 : clamp(1 - distFromCenter, 0, 1);
              const smooth = focus * focus * (3 - 2 * focus);
              const blur = prefersReducedMotion ? 0 : (1 - smooth) * 3.8;
              const opacity = prefersReducedMotion ? 1 : clamp(0.18 + smooth * 0.82, 0.14, 1);

              return (
                <div
                  key={entry.heading}
                  style={{
                    top: `${rel.toFixed(2)}%`,
                    opacity,
                    filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none',
                    transform: `translate3d(0, -50%, 0) scale(${(0.96 + smooth * 0.04).toFixed(3)})`,
                    willChange: prefersReducedMotion ? 'auto' : 'top, opacity, filter, transform',
                  }}
                  className="absolute inset-x-0 flex items-center justify-end gap-5 sm:gap-7 pr-[1px] text-right"
                >
                  <div className="min-w-0 max-w-md">
                    <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-[#F7F5EE] leading-tight">
                      {entry.heading}
                    </h3>
                    <p className="mt-1 font-body text-sm sm:text-[15px] text-[#F7F5EE]/75 leading-snug">
                      {entry.line}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`shrink-0 h-5 w-5 rounded-full border-2 border-[#132E2B] transition-colors duration-200 ${
                      smooth > 0.58 ? 'bg-[#F4C430]' : 'bg-[#F7F5EE]/55'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
