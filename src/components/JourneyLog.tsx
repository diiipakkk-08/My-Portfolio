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
 * Journey section with circular badge on the RIGHT:
 * - Desktop: Circular badge (showing two-finger salute /avatars/connect-salute.png) sits
 *   bottom-right; scrolling dither-shadow thought boxes rise upward cleanly ABOVE the circle.
 * - Mobile: Small compact circular badge on the bottom-right; crisp readable thought box
 *   appears cleanly on the LEFT side of the circle (zero overlap).
 * - Calm, audible typing ticks trigger cleanly once per milestone transition.
 */
export const JourneyLog: React.FC<JourneyLogProps> = ({
  entries = DEFAULT_ENTRIES,
  id = 'journey',
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastStepTickRef = useRef<string>('');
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

  // Calm typing ticks (at most 3 gentle ticks per milestone entry)
  useEffect(() => {
    const dist = Math.abs(exactIdx - activeIdx);
    const step = Math.floor((1 - clamp(dist / 0.5, 0, 1)) * 3);
    const key = `${activeIdx}:${step}`;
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

        {/* Timeline on LEFT side (desktop & tablet) */}
        <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 flex items-center justify-start">
          <div className="relative w-full max-w-[60%] sm:max-w-md lg:max-w-lg h-[56svh] md:h-[72svh] overflow-hidden pr-2 md:pr-6">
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
                    <h3 className="font-display text-lg sm:text-2xl md:text-3xl font-bold tracking-tight text-[#F7F5EE] leading-tight">
                      {entry.heading}
                    </h3>
                    <p className="mt-0.5 font-body text-xs sm:text-[15px] text-[#F7F5EE]/75 leading-snug">
                      {entry.line}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DESKTOP: scrolling thought box stack cleanly ABOVE the RIGHT circular badge */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute right-[5%] lg:right-[7%] bottom-[270px] h-[340px] w-[320px] z-30 overflow-hidden"
        >
          {entries.map((entry, idx) => {
            const delta = idx - exactIdx;
            if (!prefersReducedMotion && Math.abs(delta) > 1.35) return null;
            if (prefersReducedMotion && idx !== activeIdx) return null;

            const focus = prefersReducedMotion ? 1 : clamp(1 - Math.abs(delta) / 0.9, 0, 1);
            const smooth = focus * focus * (3 - 2 * focus);
            const yOffsetPx = prefersReducedMotion ? 0 : delta * 150;
            const blur = prefersReducedMotion ? 0 : (1 - smooth) * 4;
            const scale = prefersReducedMotion ? 1 : 0.94 + smooth * 0.06;
            const highlightLower = (entry.highlight ?? '').toLowerCase();
            const words = entry.bubble.split(/\s+/);

            return (
              <div
                key={`db-${entry.heading}`}
                style={{
                  top: '50%',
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
                  className="absolute inset-0 -z-20 rounded-[22px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-[22px] bg-[#F7F5EE]"
                />
                <div className="px-5 py-4 text-left">
                  <p className="font-body text-base font-semibold leading-snug text-[#141416] flex flex-wrap gap-x-[0.26em] gap-y-[0.06em]">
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
                    left: '58%',
                    top: 'calc(100% - 2px)',
                    width: '22px',
                    height: '14px',
                    background: DITHER_BG,
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    transform: 'translate(calc(-50% + 5px), 5px)',
                  }}
                  className="absolute -z-20 pointer-events-none"
                />
                <span
                  aria-hidden="true"
                  style={{
                    left: '58%',
                    top: 'calc(100% - 2px)',
                    width: '22px',
                    height: '14px',
                    backgroundColor: '#F7F5EE',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    transform: 'translateX(-50%)',
                  }}
                  className="absolute -z-10 pointer-events-none"
                />
              </div>
            );
          })}
        </div>

        {/* MOBILE: crisp readable thought box cleanly on the LEFT of the small RIGHT circle */}
        <div
          key={`mb-${activeIdx}`}
          className="md:hidden relative z-30 flex items-center justify-between gap-3 pt-3 pb-1"
        >
          <div className="relative flex-1 isolate max-w-[calc(100%-96px)]">
            <div
              aria-hidden="true"
              style={{ background: DITHER_BG, transform: 'translate(4px, 4px)' }}
              className="absolute inset-0 -z-20 rounded-[18px]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-[18px] bg-[#F7F5EE]"
            />
            <p className="px-3.5 py-2.5 font-body text-xs font-semibold leading-snug text-[#141416]">
              {entries[activeIdx]?.bubble}
            </p>
            <span
              aria-hidden="true"
              style={{
                right: '-9px',
                top: '50%',
                width: '12px',
                height: '14px',
                backgroundColor: '#F7F5EE',
                clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                transform: 'translateY(-50%)',
              }}
              className="absolute -z-10 pointer-events-none"
            />
          </div>

          {/* Small compact mobile circular badge */}
          <div className="shrink-0 h-20 w-20 rounded-full border-[3px] border-[#F7F5EE] bg-[#1B4FD8] overflow-hidden shadow-lg">
            <img
              src="/avatars/connect-salute.png"
              alt="Deepak salute pose"
              className="h-full w-full object-cover object-top scale-110"
            />
          </div>
        </div>

        {/* DESKTOP: Right-side circular badge with two-finger salute cutout */}
        <div className="hidden md:flex absolute right-[5%] lg:right-[8%] bottom-10 z-30 h-52 w-52 lg:h-56 lg:w-56 items-center justify-center rounded-full border-4 border-[#F7F5EE] bg-[#1B4FD8] overflow-hidden shadow-2xl">
          <img
            src="/avatars/connect-salute.png"
            alt="Deepak two-finger salute pose"
            className="h-full w-full object-cover object-top scale-110"
          />
        </div>
      </div>
    </section>
  );
};
