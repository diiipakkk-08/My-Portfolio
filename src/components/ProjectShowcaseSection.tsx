import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { DualDeviceShowcase, DualDeviceShowcaseProps } from './DualDeviceShowcase';
import { playKeyTick } from '../lib/typingSound';

export interface TourBubbleItem {
  eyebrow?: string;
  text: string;
  highlight?: string;
}

export interface ProjectShowcaseSectionProps {
  id: string;
  bgClass: string;
  textClass?: string;
  /** Kept optional for backwards compatibility; no longer rendered to eliminate AI-slop labels */
  eyebrow?: string;
  eyebrowClass?: string;
  title: string;
  href: string;
  buttonClass: string;
  mockupSrc?: string;
  mockupAlt?: string;
  mobileMockupSrc?: string;
  mobileMockupAlt?: string;
  dualShowcase?: Omit<DualDeviceShowcaseProps, 'title'>;
  videoUrl?: string;
  videoThumbSrc?: string;
  videoLabel?: string;
  mockupFrameClass?: string;
  side: 'left' | 'right';
  accentColor: string;
  bubbles: TourBubbleItem[];
}

const DITHER_BG =
  'conic-gradient(#141416 25%, transparent 0 50%, #141416 0 75%, transparent 0) 0 0 / 4px 4px';

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

/**
 * Clean project showcase chapter:
 * - Zero eyebrow labels (no "PRIVACY · LOCAL AI", no "CAMPUS · ACTIVE", no "EDUCATION · ANDROID SYNC").
 * - Uses global continuous vertical column lines instead of per-section grids.
 * - Supports optional overlapping real mobile screenshot + clickable YouTube walkthrough thumbnail.
 */
export const ProjectShowcaseSection: React.FC<ProjectShowcaseSectionProps> = ({
  id,
  bgClass,
  textClass = 'text-[#F7F5EE]',
  title,
  href,
  buttonClass,
  mockupSrc,
  mockupAlt,
  mobileMockupSrc,
  mobileMockupAlt,
  dualShowcase,
  videoUrl,
  videoThumbSrc,
  videoLabel = 'Watch walkthrough',
  mockupFrameClass = '',
  side,
  accentColor,
  bubbles,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bubbleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastScrollY = useRef(0);
  const velocityRef = useRef(0);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 768
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const [bubbleStates, setBubbleStates] = useState(() =>
    bubbles.map(() => ({ opacity: 1, blur: 0, scale: 1, wordProgress: 1, tilt: 0 }))
  );
  const [stageProgress, setStageProgress] = useState(0);
  const hasMeasuredRef = useRef(false);
  const revealedWordsRef = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq.removeEventListener('change', onMq);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const mobileAvatarSide: 'left' | 'right' = id === 'campus' ? 'left' : 'right';

  useEffect(() => {
    if (prefersReducedMotion) {
      setBubbleStates(
        bubbles.map(() => ({ opacity: 1, blur: 0, scale: 1, wordProgress: 1, tilt: 0 }))
      );
      return;
    }

    let rafId = 0;
    let settleTimer: number | null = null;

    const update = () => {
      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY;
      const rawVel = scrollY - lastScrollY.current;
      lastScrollY.current = scrollY;
      velocityRef.current = velocityRef.current * 0.82 + rawVel * 0.18;
      const clampedTilt = clamp(velocityRef.current * 0.08, -3.5, 3.5);

      const sectionEl = sectionRef.current;
      if (sectionEl) {
        const sRect = sectionEl.getBoundingClientRect();
        const scrollable = Math.max(1, sRect.height - vh);
        setStageProgress(clamp(-sRect.top / scrollable, 0, 1));
      }

      const nextStates = bubbles.map((_, idx) => {
        const el = bubbleRefs.current[idx];
        if (!el) return { opacity: 0, blur: 7, scale: 0.94, wordProgress: 0, tilt: 0 };
        const rect = el.getBoundingClientRect();
        const centerRatio = (rect.top + rect.height * 0.5) / vh;

        const entryStart = isDesktop ? 0.66 : 0.98;
        const peakStart = isDesktop ? 0.44 : 0.84;
        const peakEnd = isDesktop ? 0.22 : 0.72;
        const exitEnd = isDesktop ? 0.05 : 0.58;

        let focus = 0;
        if (centerRatio >= peakStart && centerRatio <= entryStart) {
          focus = 1 - (centerRatio - peakStart) / (entryStart - peakStart);
        } else if (centerRatio >= peakEnd && centerRatio < peakStart) {
          focus = 1;
        } else if (centerRatio >= exitEnd && centerRatio < peakEnd) {
          focus = (centerRatio - exitEnd) / (peakEnd - exitEnd);
        }

        const smoothFocus = focus * focus * (3 - 2 * focus);
        const wordStart = isDesktop ? 0.6 : 0.92;
        const wordSpan = isDesktop ? 0.28 : 0.24;
        const sideSign = (isDesktop ? side : mobileAvatarSide) === 'left' ? -1 : 1;

        return {
          opacity: clamp(smoothFocus, 0, 1),
          blur: (1 - smoothFocus) * 6,
          scale: 0.94 + smoothFocus * 0.06,
          wordProgress: clamp((wordStart - centerRatio) / wordSpan, 0, 1),
          tilt: clampedTilt * sideSign,
        };
      });

      const nextCounts = nextStates.map((st, idx) => {
        if (st.opacity <= 0.05) return 0;
        const words = bubbles[idx]?.text.split(/\s+/).filter(Boolean) ?? [];
        const total = words.length;
        if (total === 0) return 0;
        let lit = 0;
        for (let wIdx = 0; wIdx < total; wIdx++) {
          const threshold = wIdx / total;
          const wordAlpha = clamp((st.wordProgress - threshold * 0.72) / 0.28, 0.24, 1);
          if (wordAlpha >= 0.45) lit++;
        }
        return lit;
      });

      if (!hasMeasuredRef.current) {
        hasMeasuredRef.current = true;
        revealedWordsRef.current = nextCounts;
      } else {
        const prevCounts = revealedWordsRef.current;
        if (nextCounts.some((count, idx) => count > (prevCounts[idx] ?? 0))) {
          playKeyTick();
        }
        revealedWordsRef.current = nextCounts;
      }

      setBubbleStates(nextStates);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        velocityRef.current = 0;
        rafId = requestAnimationFrame(update);
      }, 140);
    };

    hasMeasuredRef.current = false;
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [bubbles, side, isDesktop, mobileAvatarSide, prefersReducedMotion]);

  const renderDeviceStage = (compact: boolean) => (
    <div
      className="relative w-full"
      style={
        !compact && !prefersReducedMotion
          ? {
              transform: `translate3d(0, ${(0.5 - stageProgress) * 16}px, 0)`,
              willChange: 'transform',
            }
          : undefined
      }
    >
      {dualShowcase ? (
        <DualDeviceShowcase
          {...dualShowcase}
          coverSrc={dualShowcase.coverSrc ?? mockupSrc}
          coverAlt={dualShowcase.coverAlt ?? mockupAlt}
          title={title}
        />
      ) : (
        <>
          <div
            className={`relative z-20 rounded-2xl overflow-hidden shadow-2xl border border-black/15 bg-white ${mockupFrameClass}`}
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100">
              <img src={mockupSrc} alt={mockupAlt ?? title} className="w-full h-full object-cover object-top" />
            </div>
          </div>

          {mobileMockupSrc && (
            <div
              className={`absolute z-20 rounded-[1.35rem] bg-[#141416] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.42)] border border-white/20 ${
                compact
                  ? 'right-2 -bottom-5 w-[24%] min-w-[78px] max-w-[104px]'
                  : 'right-4 md:right-6 -bottom-8 w-[20%] min-w-[116px] max-w-[162px]'
              }`}
            >
              <div className="relative z-20 overflow-hidden rounded-[1rem] aspect-[9/19] bg-neutral-900">
                <img
                  src={mobileMockupSrc}
                  alt={mobileMockupAlt ?? `${title} mobile view`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          )}

          {videoUrl && (
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch ${title} walkthrough video`}
              className={`group absolute z-20 isolate focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4FD8] rounded-xl ${
                compact ? 'left-2 -bottom-4 w-[132px]' : 'left-4 md:left-6 -bottom-6 w-[184px] md:w-[208px]'
              }`}
            >
              <div
                aria-hidden="true"
                style={{ background: DITHER_BG, transform: 'translate(4px, 4px)' }}
                className="absolute inset-0 -z-20 rounded-xl"
              />
              <div className="relative relative z-20 overflow-hidden rounded-xl border border-black/15 bg-[#141416] aspect-video shadow-xl">
                <img
                  src={videoThumbSrc ?? mockupSrc}
                  alt=""
                  className="w-full h-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col items-center justify-center p-2">
                  <span className="inline-flex h-8 w-11 md:h-9 md:w-12 items-center justify-center rounded-lg bg-[#FF0000] text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 text-[10px] md:text-[11px] font-bold text-white tracking-tight">
                    {videoLabel}
                  </span>
                </div>
              </div>
            </a>
          )}
        </>
      )}
    </div>
  );

  const renderBubble = (bubble: TourBubbleItem, idx: number, mobileMode: boolean) => {
    const st = bubbleStates[idx] ?? {
      opacity: 1,
      blur: 0,
      scale: 1,
      wordProgress: 1,
      tilt: 0,
    };
    const words = bubble.text.split(/\s+/).filter(Boolean);
    const highlightLower = bubble.highlight?.toLowerCase() ?? '';
    const pointsLeft = mobileMode && mobileAvatarSide === 'left';
    const pointsRight = mobileMode && mobileAvatarSide === 'right';

    return (
      <div
        style={{
          transformOrigin: mobileMode
            ? pointsLeft
              ? '0% 70%'
              : '100% 70%'
            : side === 'left'
              ? '25% 100%'
              : '75% 100%',
          opacity: st.opacity,
          filter: st.blur > 0.15 ? `blur(${st.blur.toFixed(2)}px)` : 'none',
          transform: `translate3d(0, 0, 0) scale(${st.scale.toFixed(3)}) rotate(${st.tilt.toFixed(2)}deg)`,
          transition: 'transform 0.12s ease-out',
          willChange: prefersReducedMotion ? 'auto' : 'opacity, filter, transform',
        }}
        className="relative isolate w-full max-w-full md:max-w-sm"
      >
        <div
          aria-hidden="true"
          style={{
            background: DITHER_BG,
            transform: mobileMode ? 'translate(5px, 5px)' : 'translate(6px, 6px)',
          }}
          className="absolute inset-0 -z-20 rounded-[20px] md:rounded-[24px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-[20px] md:rounded-[24px] bg-[#F7F5EE]"
        />

        <div className="px-4 py-3.5 sm:px-6 sm:py-5 text-left">
          <p
            aria-label={bubble.text}
            style={{
              fontSize: mobileMode ? '1rem' : 'clamp(1.05rem, 1.45vw, 1.35rem)',
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
            className="font-semibold text-[#141416] flex flex-wrap gap-x-[0.26em] gap-y-[0.06em]"
          >
            {words.map((word, wIdx) => {
              const threshold = wIdx / Math.max(words.length, 1);
              const wordAlpha = clamp((st.wordProgress - threshold * 0.72) / 0.28, 0.24, 1);
              const cleanWord = word.toLowerCase().replace(/[^a-z0-9-]/g, '');
              const isHighlighted =
                Boolean(highlightLower) &&
                cleanWord.length > 2 &&
                highlightLower.includes(cleanWord);

              return (
                <span
                  key={wIdx}
                  style={{
                    color: isHighlighted ? accentColor : '#141416',
                    opacity: wordAlpha,
                  }}
                  className="inline-block"
                >
                  {word}
                </span>
              );
            })}
          </p>
        </div>

        {pointsLeft && (
          <>
            <span
              aria-hidden="true"
              style={{
                left: '-11px',
                bottom: '22px',
                width: '14px',
                height: '18px',
                background: DITHER_BG,
                clipPath: 'polygon(100% 0, 0 50%, 100% 100%)',
                transform: 'translate(4px, 5px)',
              }}
              className="absolute -z-20 pointer-events-none"
            />
            <span
              aria-hidden="true"
              style={{
                left: '-11px',
                bottom: '22px',
                width: '14px',
                height: '18px',
                backgroundColor: '#F7F5EE',
                clipPath: 'polygon(100% 0, 0 50%, 100% 100%)',
              }}
              className="absolute -z-10 pointer-events-none"
            />
          </>
        )}

        {pointsRight && (
          <>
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
          </>
        )}

        {!mobileMode && (
          <>
            <span
              aria-hidden="true"
              style={{
                left: side === 'left' ? '26%' : '74%',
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
                left: side === 'left' ? '26%' : '74%',
                top: 'calc(100% - 2px)',
                width: '24px',
                height: '16px',
                backgroundColor: '#F7F5EE',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                transform: 'translateX(-50%)',
              }}
              className="absolute -z-10 pointer-events-none"
            />
          </>
        )}
      </div>
    );
  };

  if (!isDesktop) {
    return (
      <section
        id={id}
        ref={sectionRef}
        aria-labelledby={`${id}-heading`}
        className={`relative w-full ${bgClass} ${textClass}`}
      >
        <div className="sticky top-0 z-20 h-[100svh] w-full flex flex-col justify-start px-5 pt-10 overflow-hidden">
          <div className="relative z-20 w-full max-w-lg mx-auto space-y-4">
            <div>
              <h3
                id={`${id}-heading`}
                className="font-display text-[2.15rem] font-black tracking-tight leading-[1.02]"
              >
                {title}
              </h3>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-3 inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full font-bold text-xs tracking-wide shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${buttonClass}`}
              >
                <span>View project</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>

            {renderDeviceStage(true)}
          </div>
        </div>

        <div className="relative -mt-[100svh] pt-[60svh] pb-[16svh] pointer-events-none z-30 px-4">
          <div className="w-full max-w-lg mx-auto">
            {bubbles.map((bubble, idx) => (
              <div
                key={`${id}-mob-bubble-${idx}`}
                ref={(el) => {
                  bubbleRefs.current[idx] = el;
                }}
                className={`min-h-[24svh] flex items-center ${
                  mobileAvatarSide === 'left' ? 'pl-[45%] pr-1' : 'pr-[45%] pl-1'
                }`}
              >
                {renderBubble(bubble, idx, true)}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-heading`}
      className={`relative w-full ${bgClass} ${textClass}`}
    >
      <div className="sticky top-0 z-20 h-[100svh] w-full flex items-center px-6 md:px-16 overflow-hidden">
        <div className="relative z-20 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div
            className={`md:col-span-8 space-y-6 ${
              side === 'left' ? 'md:col-start-5' : 'md:col-start-1'
            }`}
          >
            <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3
                id={`${id}-heading`}
                className="font-display text-4xl sm:text-5xl md:text-6xl font-black tracking-tight"
              >
                {title}
              </h3>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full font-bold text-xs tracking-wider uppercase transition-colors shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${buttonClass}`}
              >
                <span>View Project</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>

            {renderDeviceStage(false)}
          </div>
        </div>
      </div>

      <div className="relative -mt-[100svh] pt-[56svh] pb-[52svh] pointer-events-none z-30 px-6 md:px-16">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
          <div
            className={`md:col-span-4 flex flex-col ${
              side === 'left' ? 'md:col-start-1 pr-2 md:pr-6' : 'md:col-start-9 pl-2 md:pl-6'
            }`}
          >
            {bubbles.map((bubble, idx) => (
              <div
                key={`${id}-tour-bubble-${idx}`}
                ref={(el) => {
                  bubbleRefs.current[idx] = el;
                }}
                className="min-h-[44svh] flex items-center"
              >
                {renderBubble(bubble, idx, false)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
