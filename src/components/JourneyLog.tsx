import React, { useEffect, useRef, useState } from 'react';
import { playKeyTick } from '../lib/typingSound';

export interface JourneyEntry {
  heading: string;
  line: string;
  bubble: string;
  highlight?: string;
}

const DEFAULT_ENTRIES: JourneyEntry[] = [
  {
    heading: 'First Day',
    line: 'Walked into BPPIMT, Kolkata curious and ready to build.',
    bubble: 'Walked into college curious and hungry to build real things.',
    highlight: 'curious build',
  },
  {
    heading: 'Class Rep',
    line: 'Made close friends early and led the room.',
    bubble: 'Stepped up as class rep early and learned how to lead people.',
    highlight: 'lead people',
  },
  {
    heading: 'Web Craft',
    line: 'Dived into full-stack development and learned by building.',
    bubble: 'Got hooked on full-stack web development and started building solutions from scratch.',
    highlight: 'full-stack solutions',
  },
  {
    heading: 'Rough Patch',
    line: 'Drifted briefly, paused, then hit reset.',
    bubble: 'Hit a rough patch, paused, and reset with sharper focus.',
    highlight: 'sharper focus',
  },
  {
    heading: 'Campus Market',
    line: 'Built in 2nd year so classmates could pass tools to juniors.',
    bubble: 'In my second year, I built Campus Market so classmates could share engineering gear and drawing tools with juniors.',
    highlight: 'campus market engineering drawing juniors',
  },
  {
    heading: 'LearnOpia',
    line: 'Built to tackle learning distractions with focused coursework.',
    bubble: 'Faced constant learning distractions, so I built LearnOpia to keep courses, notes, and attendance focused.',
    highlight: 'learning distractions learnopia focused',
  },
  {
    heading: 'Shipping Live',
    line: 'Building scalable business solutions and real-world software.',
    bubble: 'Now building scalable full-stack web solutions for businesses and solving real-world problems.',
    highlight: 'scalable businesses real-world',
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
 * Journey section matching ProjectShowcaseSection's scale & thought-box style:
 * - NO circle here — full-size /avatars/journey.png cutout sits on the RIGHT (same scale as project sections).
 * - BIGGER milestone headings, SMALLER concise description lines.
 * - Full-size ProjectShowcaseSection dither-shadow thought boxes (max-w-sm) cleanly to the LEFT
 *   of the cutout on desktop, and readable above/left of the cutout on mobile.
 */
export const JourneyLog: React.FC<JourneyLogProps> = ({
  entries = DEFAULT_ENTRIES,
  id = 'journey',
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastStepTickRef = useRef<string>('');
  const hasInitializedSoundRef = useRef(false);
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
  const exactIdx = progress * span;
  const activeIdx = clamp(Math.round(exactIdx), 0, count - 1);
  const sectionHeightSv = Math.max(320, 150 + count * 50);

  useEffect(() => {
    const dist = Math.abs(exactIdx - activeIdx);
    const step = Math.floor((1 - clamp(dist / 0.5, 0, 1)) * 3);
    const key = `${activeIdx}:${step}`;
    if (!hasInitializedSoundRef.current) {
      hasInitializedSoundRef.current = true;
      lastStepTickRef.current = key;
      return;
    }
    if (key !== lastStepTickRef.current && dist < 0.4 && progress > 0.02 && progress < 0.98) {
      lastStepTickRef.current = key;
      playKeyTick();
    }
  }, [activeIdx, exactIdx, progress]);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-heading`}
      style={{ minHeight: `${sectionHeightSv}svh` }}
      className="relative w-full bg-[#132E2B] text-[#F7F5EE]"
    >
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between px-4 sm:px-8 md:px-16 py-8 md:py-12 overflow-hidden">
        {/* Heading top-left */}
        <div className="relative z-20 mx-auto w-full max-w-7xl">
          <h2
            id={`${id}-heading`}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
          >
            Journey
          </h2>
        </div>

        {/* Timeline on LEFT side — BIGGER headings, SMALLER description lines */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 flex items-center justify-start">
          <div className="relative w-full max-w-[65%] sm:max-w-md lg:max-w-lg h-[58svh] md:h-[72svh] overflow-hidden pr-2 md:pr-6">
            <div
              aria-hidden="true"
              className="absolute left-2.5 top-2 bottom-2 w-[1.5px] bg-[#F7F5EE]/32"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#132E2B] to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#132E2B] to-transparent z-10"
            />

            {entries.map((entry, idx) => {
              const stepPct = 36;
              const centerOffset = (idx - exactIdx) * stepPct;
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
                  className="absolute inset-x-0 flex items-center gap-3 sm:gap-6 pl-[1px]"
                >
                  <span
                    aria-hidden="true"
                    className={`shrink-0 h-4 w-4 sm:h-5 sm:w-5 rounded-full border-2 border-[#132E2B] transition-colors duration-200 ${
                      smooth > 0.58 ? 'bg-[#F4C430]' : 'bg-[#F7F5EE]/55'
                    }`}
                  />
                  <div className="min-w-0 max-w-md">
                    <h3 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F7F5EE] leading-[1.02]">
                      {entry.heading}
                    </h3>
                    <p className="mt-1 font-body text-[11px] sm:text-xs md:text-[13px] text-[#F7F5EE]/72 leading-snug">
                      {entry.line}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Full-size ProjectShowcaseSection-style scrolling thought boxes (LEFT of RIGHT cutout) */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute right-[25%] lg:right-[24%] inset-y-0 w-full max-w-sm z-40 overflow-hidden"
        >
          {entries.map((entry, idx) => {
            const delta = idx - exactIdx;
            if (!prefersReducedMotion && Math.abs(delta) > 1.3) return null;
            if (prefersReducedMotion && idx !== activeIdx) return null;

            const focus = prefersReducedMotion ? 1 : clamp(1 - Math.abs(delta) / 0.9, 0, 1);
            const smooth = focus * focus * (3 - 2 * focus);
            const yOffsetPx = prefersReducedMotion ? 0 : delta * 175;
            const blur = prefersReducedMotion ? 0 : (1 - smooth) * 4.5;
            const scale = prefersReducedMotion ? 1 : 0.94 + smooth * 0.06;
            const highlightLower = (entry.highlight ?? '').toLowerCase();
            const words = entry.bubble.split(/\s+/);

            return (
              <div
                key={`db-${entry.heading}`}
                style={{
                  top: '46%',
                  opacity: smooth,
                  filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none',
                  transform: `translate3d(0, calc(-50% + ${yOffsetPx.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`,
                  willChange: prefersReducedMotion ? 'auto' : 'opacity, filter, transform',
                }}
                className="absolute inset-x-0 isolate"
              >
                <div
                  aria-hidden="true"
                  style={{ background: DITHER_BG, transform: 'translate(6px, 6px)' }}
                  className="absolute inset-0 -z-20 rounded-[24px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-[24px] bg-[#F7F5EE]"
                />
                <div className="px-6 py-5 text-left">
                  <p
                    aria-label={entry.bubble}
                    style={{
                      fontSize: 'clamp(1.05rem, 1.45vw, 1.35rem)',
                      lineHeight: 1.2,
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
                <span
                  aria-hidden="true"
                  style={{
                    right: '-11px',
                    bottom: '22px',
                    width: '14px',
                    height: '18px',
                    background: DITHER_BG,
                    clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                    transform: 'translate(5px, 5px)',
                  }}
                  className="absolute -z-20 pointer-events-none"
                />
                <span
                  aria-hidden="true"
                  style={{
                    right: '-11px',
                    bottom: '22px',
                    width: '14px',
                    height: '18px',
                    backgroundColor: '#F7F5EE',
                    clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                  }}
                  className="absolute -z-10 pointer-events-none"
                />
              </div>
            );
          })}
        </div>

        {/* MOBILE: Full-width readable thought box on the LEFT of the RIGHT-side cutout */}
        <div
          key={`mb-${activeIdx}`}
          className="md:hidden relative z-40 max-w-[66%] pb-3 isolate"
        >
          <div
            aria-hidden="true"
            style={{ background: DITHER_BG, transform: 'translate(5px, 5px)' }}
            className="absolute inset-0 -z-20 rounded-[20px]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-[20px] bg-[#F7F5EE]"
          />
          <p className="px-4 py-3.5 font-body text-sm font-semibold leading-snug text-[#141416]">
            {entries[activeIdx]?.bubble}
          </p>
          <span
            aria-hidden="true"
            style={{
              right: '-10px',
              bottom: '20px',
              width: '13px',
              height: '16px',
              backgroundColor: '#F7F5EE',
              clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
            }}
            className="absolute -z-10 pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
};
