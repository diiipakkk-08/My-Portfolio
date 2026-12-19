import React, { useEffect, useRef, useState } from 'react';

export interface JourneyEntry {
  heading: string;
  line: string;
  bubble: string;
  highlight?: string;
}

const DEFAULT_ENTRIES: JourneyEntry[] = [
  {
    heading: 'First Day',
    line: 'Walked into college curious and ready to build.',
    bubble: 'Started college curious and hungry to build real things.',
    highlight: 'curious build',
  },
  {
    heading: 'Class Rep',
    line: 'Made close friends early and started leading the room.',
    bubble: 'Stepped up as class rep and learned to lead people early.',
    highlight: 'lead people',
  },
  {
    heading: 'First Code',
    line: 'Shipped small tools that solved everyday student friction.',
    bubble: 'Shipped my first small tools to fix real student friction.',
    highlight: 'student friction',
  },
  {
    heading: 'Rough Patch',
    line: 'Skipped lectures, drifted briefly, then hit reset.',
    bubble: 'Hit a rough patch, paused, and reset with sharper focus.',
    highlight: 'sharper focus',
  },
  {
    heading: 'Campus Market',
    line: 'Built a peer marketplace so nothing useful went wasted.',
    bubble: 'Built Campus Marketplace so useful gear never went wasted.',
    highlight: 'Campus Marketplace',
  },
  {
    heading: 'LearnOpia',
    line: 'Made distraction-free playlists and an offline attendance tracker.',
    bubble: 'Built LearnOpia to keep focus clean across playlists and classes.',
    highlight: 'LearnOpia focus',
  },
  {
    heading: 'Shipping Live',
    line: 'Now building production web apps and mentoring peers.',
    bubble: 'Now shipping live web apps and helping other builders grow.',
    highlight: 'live web apps',
  },
];

const DITHER_BG =
  'conic-gradient(#141416 25%, transparent 0 50%, #141416 0 75%, transparent 0) 0 0 / 4px 4px';

interface JourneyLogProps {
  entries?: JourneyEntry[];
  id?: string;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

/**
 * LEFT-side scrolling Journey section:
 * - Cutout sits on the RIGHT (/avatars/journey.png).
 * - Uses the EXACT same dither-shadow cream thought/speech box as ProjectShowcaseSection
 *   (DITHER_BG offset shadow + rounded-[24px] #F7F5EE box + downward dither-shadow tail).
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
  const activeEntry = entries[activeIdx] ?? entries[0];
  const highlightLower = (activeEntry.highlight ?? '').toLowerCase();
  const words = activeEntry.bubble.split(/\s+/);
  const sectionHeightSv = Math.max(320, 150 + count * 50);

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
        <div className="relative z-20 mx-auto w-full max-w-7xl">
          <h2
            id={`${id}-heading`}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
          >
            Journey
          </h2>
        </div>

        {/* Tall fixed-length timeline on LEFT side */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 flex items-center justify-start">
          <div className="relative w-full max-w-xl h-[70svh] md:h-[74svh] overflow-hidden pr-2 md:pr-8">
            <div
              aria-hidden="true"
              className="absolute left-2.5 top-2 bottom-2 w-[1.5px] bg-[#F7F5EE]/32"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#132E2B] to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#132E2B] to-transparent z-10"
            />

            {entries.map((entry, idx) => {
              const stepPct = 36;
              const centerOffset = (idx - progress * span) * stepPct;
              const rel = 50 + centerOffset;
              const distFromCenter = Math.abs(rel - 50) / 52;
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

        {/* Exact ProjectShowcaseSection-style dither-shadow thought/speech box above the RIGHT cutout */}
        <div
          key={activeIdx}
          aria-live="polite"
          className="pointer-events-none absolute right-5 sm:right-10 md:right-[6%] lg:right-[9%] bottom-[42svh] sm:bottom-[48svh] z-30 w-[230px] sm:w-[300px] md:w-[330px] isolate transition-all duration-300"
        >
          <div
            aria-hidden="true"
            style={{
              background: DITHER_BG,
              transform: 'translate(6px, 6px)',
            }}
            className="absolute inset-0 -z-20 rounded-[20px] md:rounded-[24px]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-[20px] md:rounded-[24px] bg-[#F7F5EE]"
          />
          <div className="px-4 py-3.5 sm:px-6 sm:py-5 text-left">
            <p
              style={{
                fontSize: 'clamp(0.95rem, 1.35vw, 1.2rem)',
                lineHeight: 1.22,
                letterSpacing: '-0.02em',
              }}
              className="font-body font-semibold text-[#141416] flex flex-wrap gap-x-[0.26em] gap-y-[0.06em]"
            >
              {words.map((word, wIdx) => {
                const clean = word.toLowerCase().replace(/[^a-z0-9-]/g, '');
                const isHl = clean.length > 2 && highlightLower.includes(clean);
                return (
                  <span
                    key={wIdx}
                    style={{ color: isHl ? '#1B4FD8' : '#141416' }}
                    className="inline-block"
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          </div>
          {/* Downward speech tail + dither shadow matching ProjectShowcaseSection */}
          <span
            aria-hidden="true"
            style={{
              left: '70%',
              top: 'calc(100% - 2px)',
              width: '24px',
              height: '16px',
              background: DITHER_BG,
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              transform: 'translate(calc(-50% + 6px), 6px)',
            }}
            className="absolute -z-20 pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              left: '70%',
              top: 'calc(100% - 2px)',
              width: '24px',
              height: '16px',
              backgroundColor: '#F7F5EE',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              transform: 'translateX(-50%)',
            }}
            className="absolute -z-10 pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
};
