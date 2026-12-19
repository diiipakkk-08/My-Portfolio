import React, { useEffect, useRef, useState } from 'react';

export interface JourneyEntry {
  heading: string;
  line: string;
}

const DEFAULT_ENTRIES: JourneyEntry[] = [
  {
    heading: 'First Year',
    line: 'Found my people and stepped up as Class Rep.',
  },
  {
    heading: 'Rough Patch',
    line: 'Skipped lectures, drifted, then learned to reset.',
  },
  {
    heading: 'Campus Tools',
    line: 'Built a marketplace and tracker my friends actually used.',
  },
  {
    heading: 'Shipping Live',
    line: 'Moved from side projects to real production systems.',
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
 * Fixed-height sticky scrolling Journey section:
 * - "Journey" heading stays top-left; avatar sits on the LEFT side.
 * - Vertical line stays FIXED in length on the RIGHT side.
 * - Headings & 1-line notes sit to the LEFT of the line & dots.
 * - As you scroll down, entries glide UP along the fixed line, blurring at top and bottom.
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
  // Scroll track gives comfortable pacing for every milestone to glide through
  const sectionHeightSv = Math.max(220, 120 + count * 52);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-heading`}
      style={{ minHeight: `${sectionHeightSv}svh` }}
      className="relative w-full bg-[#132E2B] text-[#F7F5EE]"
    >
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between px-5 sm:px-8 md:px-16 py-12 md:py-16 overflow-hidden">
        {/* Top-left heading */}
        <div className="relative z-20 mx-auto w-full max-w-7xl">
          <h2
            id={`${id}-heading`}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
          >
            Journey
          </h2>
        </div>

        {/* Fixed-height scroll window: line on RIGHT, headings & dots to the LEFT */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 flex items-center justify-end">
          <div className="relative w-full max-w-xl h-[56svh] md:h-[60svh] overflow-hidden">
            {/* Fixed-length vertical line on the RIGHT edge */}
            <div
              aria-hidden="true"
              className="absolute right-2.5 top-4 bottom-4 w-[1.5px] bg-[#F7F5EE]/30"
            />

            {/* Top & bottom soft gradient masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#132E2B] to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#132E2B] to-transparent z-10"
            />

            {/* Moving entries driven by scroll progress */}
            {entries.map((entry, idx) => {
              const span = Math.max(count - 1, 1);
              // Relative vertical position in percentage (50 = dead center of the fixed line)
              const rel = (idx / span - progress) * (count * 38) + 50;
              const distFromCenter = Math.abs(rel - 50) / 42;
              const focus = prefersReducedMotion ? 1 : clamp(1 - distFromCenter, 0, 1);
              const smooth = focus * focus * (3 - 2 * focus);
              const blur = prefersReducedMotion ? 0 : (1 - smooth) * 5;
              const opacity = prefersReducedMotion ? 1 : clamp(smooth * 1.15, 0, 1);

              return (
                <div
                  key={entry.heading}
                  style={{
                    top: `${rel.toFixed(2)}%`,
                    opacity,
                    filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none',
                    transform: `translate3d(0, -50%, 0) scale(${(0.95 + smooth * 0.05).toFixed(3)})`,
                    willChange: prefersReducedMotion ? 'auto' : 'top, opacity, filter, transform',
                  }}
                  className="absolute inset-x-0 right-0 flex items-center justify-end gap-5 sm:gap-7 pr-[1px]"
                >
                  <div className="text-right max-w-sm">
                    <h3 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F7F5EE] leading-tight">
                      {entry.heading}
                    </h3>
                    <p className="mt-1 font-body text-sm sm:text-base text-[#F7F5EE]/75 leading-snug">
                      {entry.line}
                    </p>
                  </div>

                  {/* Dot anchored directly onto the fixed RIGHT vertical line */}
                  <span
                    aria-hidden="true"
                    className={`shrink-0 h-5 w-5 rounded-full border-2 border-[#132E2B] transition-colors duration-200 ${
                      smooth > 0.55 ? 'bg-[#F4C430]' : 'bg-[#F7F5EE]/50'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Breathing room on the bottom-left for the narrator cutout */}
        <div className="h-24 md:h-28" aria-hidden="true" />
      </div>
    </section>
  );
};
