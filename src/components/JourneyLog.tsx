import React, { useEffect, useRef, useState } from 'react';

export interface JourneyEntry {
  heading: string;
  line: string;
  bubble: string;
}

const DEFAULT_ENTRIES: JourneyEntry[] = [
  {
    heading: 'First Day',
    line: 'Walked into college curious and ready to build.',
    bubble: 'Started right here.',
  },
  {
    heading: 'Class Rep',
    line: 'Made close friends early and started leading the room.',
    bubble: 'Learned to lead early.',
  },
  {
    heading: 'First Code',
    line: 'Shipped small tools that solved everyday student friction.',
    bubble: 'First real builds.',
  },
  {
    heading: 'Rough Patch',
    line: 'Skipped lectures, drifted briefly, then hit reset.',
    bubble: 'Reset & focused up.',
  },
  {
    heading: 'Campus Market',
    line: 'Built a peer marketplace so nothing useful went wasted.',
    bubble: 'Solved campus friction.',
  },
  {
    heading: 'LearnOpia',
    line: 'Made distraction-free playlists and an offline attendance tracker.',
    bubble: 'Built for focus.',
  },
  {
    heading: 'Shipping Live',
    line: 'Now building production web apps and mentoring peers.',
    bubble: 'Still shipping daily.',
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
 * LEFT-side scrolling Journey section:
 * - Avatar sits on the RIGHT side (/avatars/journey.png) with an animated speech
 *   bubble that updates cleanly as you scroll through each milestone.
 * - Heading "Journey" and tall fixed vertical line stay cleanly on the LEFT side.
 * - Balanced spacing (27% per step) so entries read cleanly with smooth scroll reveal.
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
  const activeIdx = clamp(Math.round(progress * span), 0, count - 1);
  const activeBubble = entries[activeIdx]?.bubble ?? '';
  const sectionHeightSv = Math.max(280, 130 + count * 42);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-heading`}
      style={{ minHeight: `${sectionHeightSv}svh` }}
      className="relative w-full bg-[#132E2B] text-[#F7F5EE]"
    >
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between px-5 sm:px-8 md:px-16 py-10 md:py-14 overflow-hidden">
        {/* Heading top-left */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex items-start justify-between gap-6">
          <h2
            id={`${id}-heading`}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
          >
            Journey
          </h2>

          {/* Animated speech bubble floating above the RIGHT-side Journey cutout */}
          <div
            key={activeIdx}
            className="hidden sm:flex items-center px-4 py-2 rounded-2xl rounded-br-sm bg-[#F7F5EE] text-[#141416] font-body text-sm font-medium shadow-lg transition-all duration-300 ease-out animate-[fadeIn_280ms_ease-out]"
            aria-live="polite"
          >
            {activeBubble}
          </div>
        </div>

        {/* Tall fixed-length timeline on LEFT side (leaves RIGHT open for cutout) */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 flex items-center justify-start">
          <div className="relative w-full max-w-xl h-[70svh] md:h-[74svh] overflow-hidden pr-2 md:pr-8">
            {/* Fixed tall vertical line on LEFT edge */}
            <div
              aria-hidden="true"
              className="absolute left-2.5 top-2 bottom-2 w-[1.5px] bg-[#F7F5EE]/32"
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
              const stepPct = 27;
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
                  className="absolute inset-x-0 flex items-center gap-5 sm:gap-7 pl-[1px]"
                >
                  <span
                    aria-hidden="true"
                    className={`shrink-0 h-5 w-5 rounded-full border-2 border-[#132E2B] transition-colors duration-200 ${
                      smooth > 0.58 ? 'bg-[#F4C430]' : 'bg-[#F7F5EE]/55'
                    }`}
                  />
                  <div className="min-w-0 max-w-md">
                    <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-[#F7F5EE] leading-tight">
                      {entry.heading}
                    </h3>
                    <p className="mt-1 font-body text-sm sm:text-[15px] text-[#F7F5EE]/75 leading-snug">
                      {entry.line}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact mobile speech bubble above bottom-right cutout */}
        <div
          key={`m-${activeIdx}`}
          className="sm:hidden relative z-30 self-end mb-2 px-3.5 py-1.5 rounded-2xl rounded-br-sm bg-[#F7F5EE] text-[#141416] font-body text-xs font-medium shadow-md"
        >
          {activeBubble}
        </div>
      </div>
    </section>
  );
};
