import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface TourBubbleItem {
  eyebrow: string;
  text: string;
  highlight?: string;
}

export interface ProjectShowcaseSectionProps {
  id: string;
  bgClass: string;
  textClass?: string;
  eyebrow: string;
  eyebrowClass: string;
  title: string;
  href: string;
  buttonClass: string;
  mockupSrc: string;
  mockupAlt: string;
  mockupFrameClass: string;
  side: 'left' | 'right';
  accentColor: string;
  bubbles: TourBubbleItem[];
}

const DITHER_BG =
  'conic-gradient(#0b0b0c 25%, transparent 0 50%, #0b0b0c 0 75%, transparent 0) 0 0 / 4px 4px';

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

/**
 * Space-optimized ProjectShowcaseSection:
 * - Desktop (>= 768px): Pinned sebg.ch stage with overlapping blur -> crisp -> blur tour bubbles.
 * - Mobile (< 768px): Compact single-screen layout that shows ONE warm-paper bubble at a time
 *   with smooth step transitions + interactive dot/arrow controls (cuts section height by ~65%!).
 */
export const ProjectShowcaseSection: React.FC<ProjectShowcaseSectionProps> = ({
  id,
  bgClass,
  textClass = 'text-white',
  eyebrow,
  eyebrowClass,
  title,
  href,
  buttonClass,
  mockupSrc,
  mockupAlt,
  mockupFrameClass,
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
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);

  const [bubbleStates, setBubbleStates] = useState(() =>
    bubbles.map(() => ({ opacity: 1, blur: 0, scale: 1, wordProgress: 1, tilt: 0 }))
  );
  const [stageProgress, setStageProgress] = useState(0);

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

  // Desktop scroll-linked blur -> crisp -> blur bubbles
  useEffect(() => {
    if (!isDesktop || prefersReducedMotion) {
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
      const clampedTilt = clamp(velocityRef.current * 0.09, -4.5, 4.5);

      const sectionEl = sectionRef.current;
      if (sectionEl) {
        const sRect = sectionEl.getBoundingClientRect();
        const scrollable = Math.max(1, sRect.height - vh);
        setStageProgress(clamp(-sRect.top / scrollable, 0, 1));
      }

      const nextStates = bubbles.map((_, idx) => {
        const el = bubbleRefs.current[idx];
        if (!el) return { opacity: 0, blur: 8, scale: 0.94, wordProgress: 0, tilt: 0 };
        const rect = el.getBoundingClientRect();
        const centerRatio = (rect.top + rect.height * 0.5) / vh;

        let focus = 0;
        if (centerRatio >= 0.42 && centerRatio <= 0.66) {
          focus = 1 - (centerRatio - 0.42) / 0.24;
        } else if (centerRatio >= 0.2 && centerRatio < 0.42) {
          focus = 1;
        } else if (centerRatio >= 0.04 && centerRatio < 0.2) {
          focus = (centerRatio - 0.04) / 0.16;
        }

        const smoothFocus = focus * focus * (3 - 2 * focus);
        return {
          opacity: clamp(smoothFocus, 0, 1),
          blur: (1 - smoothFocus) * 8,
          scale: 0.93 + smoothFocus * 0.07,
          wordProgress: clamp((0.6 - centerRatio) / 0.28, 0, 1),
          tilt: clampedTilt * (side === 'left' ? -1 : 1),
        };
      });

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

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [bubbles, side, isDesktop, prefersReducedMotion]);

  const renderBubbleCard = (bubble: TourBubbleItem, idx: number, mobileMode: boolean) => {
    const st = bubbleStates[idx] ?? {
      opacity: 1,
      blur: 0,
      scale: 1,
      wordProgress: 1,
      tilt: 0,
    };
    const words = bubble.text.split(' ');
    const highlightLower = bubble.highlight?.toLowerCase() ?? '';

    return (
      <div
        style={
          mobileMode
            ? undefined
            : {
                transformOrigin: side === 'left' ? '25% 100%' : '75% 100%',
                opacity: st.opacity,
                filter: st.blur > 0.15 ? `blur(${st.blur.toFixed(2)}px)` : 'none',
                transform: `translate3d(0, 0, 0) scale(${st.scale.toFixed(3)}) rotate(${st.tilt.toFixed(2)}deg)`,
                transition: 'transform 0.12s ease-out',
                willChange: 'opacity, filter, transform',
              }
        }
        className="relative isolate w-full max-w-full md:max-w-sm"
      >
        <div
          aria-hidden="true"
          style={{
            background: DITHER_BG,
            transform: mobileMode ? 'translate(4px, 4px)' : 'translate(6px, 6px)',
          }}
          className="absolute inset-0 -z-20 rounded-[20px] md:rounded-[24px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-[20px] md:rounded-[24px] bg-[#fbfbf8]"
        />
        <div className="px-5 py-4 sm:px-6 sm:py-5 text-left">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span
              style={{ color: accentColor }}
              className="text-[11px] font-bold tracking-[0.14em] uppercase"
            >
              {bubble.eyebrow}
            </span>
            {mobileMode && (
              <span className="text-[11px] font-mono font-semibold text-neutral-400">
                0{idx + 1} / 0{bubbles.length}
              </span>
            )}
          </div>
          <p
            style={{
              fontSize: mobileMode ? '0.98rem' : 'clamp(1.05rem, 1.45vw, 1.35rem)',
              lineHeight: 1.25,
              letterSpacing: '-0.015em',
            }}
            className="font-semibold text-[#0b0b0c] flex flex-wrap gap-x-[0.26em] gap-y-[0.06em]"
          >
            {words.map((word, wIdx) => {
              const threshold = wIdx / Math.max(words.length, 1);
              const wordAlpha = mobileMode
                ? 1
                : clamp((st.wordProgress - threshold * 0.72) / 0.28, 0.25, 1);
              const cleanWord = word.toLowerCase().replace(/[^a-z0-9-]/g, '');
              const isHighlighted =
                Boolean(highlightLower) &&
                cleanWord.length > 2 &&
                highlightLower.includes(cleanWord);

              return (
                <span
                  key={wIdx}
                  style={{
                    color: isHighlighted ? accentColor : '#0b0b0c',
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
                backgroundColor: '#fbfbf8',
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

  // Mobile layout: ONE bubble shown at a time with smooth swap & step controls (compact single screen!)
  if (!isDesktop) {
    const prev = () => setActiveMobileIdx((i) => (i - 1 + bubbles.length) % bubbles.length);
    const next = () => setActiveMobileIdx((i) => (i + 1) % bubbles.length);

    return (
      <section
        id={id}
        ref={sectionRef}
        aria-labelledby={`${id}-heading`}
        className={`relative w-full min-h-[100svh] flex items-center ${bgClass} ${textClass} px-5 pt-20 pb-24`}
      >
        <div className="w-full max-w-xl mx-auto space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <span className={`font-mono text-[11px] uppercase tracking-widest ${eyebrowClass}`}>
                {eyebrow}
              </span>
              <h3
                id={`${id}-heading`}
                className="text-3xl font-black tracking-tight mt-0.5 leading-tight"
              >
                {title}
              </h3>
            </div>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`shrink-0 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full font-bold text-[11px] tracking-wider uppercase shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${buttonClass}`}
            >
              <span>View</span>
              <ArrowRight size={13} aria-hidden="true" />
            </a>
          </div>

          <div className={`rounded-2xl overflow-hidden shadow-2xl aspect-[16/10] ${mockupFrameClass}`}>
            <img src={mockupSrc} alt={mockupAlt} className="w-full h-full object-cover" />
          </div>

          {/* Single active bubble slot — smooth fade/lift between steps */}
          <div className="relative min-h-[118px] pr-1">
            {bubbles.map((bubble, idx) => {
              const active = idx === activeMobileIdx;
              return (
                <div
                  key={`${id}-mob-step-${idx}`}
                  aria-hidden={!active}
                  style={{
                    opacity: active ? 1 : 0,
                    transform: active ? 'translate3d(0, 0, 0)' : 'translate3d(0, 8px, 0)',
                    transition: prefersReducedMotion
                      ? 'none'
                      : 'opacity 0.28s ease, transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)',
                    pointerEvents: active ? 'auto' : 'none',
                  }}
                  className={active ? 'relative' : 'absolute inset-0'}
                >
                  {renderBubbleCard(bubble, idx, true)}
                </div>
              );
            })}
          </div>

          {/* Compact step controls leaving bottom-right clear for mini avatar badge */}
          <div className="flex items-center gap-2 pr-20">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous note"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-neutral-950 shadow-md active:scale-95 transition-transform focus:outline-none focus-visible:ring-2"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next note"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-neutral-950 shadow-md active:scale-95 transition-transform focus:outline-none focus-visible:ring-2"
            >
              <ChevronRight size={18} />
            </button>
            <div className="flex items-center gap-1.5 ml-2" role="tablist" aria-label={`${title} highlights`}>
              {bubbles.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeMobileIdx}
                  aria-label={`Show note ${idx + 1}`}
                  onClick={() => setActiveMobileIdx(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeMobileIdx ? 'w-6 bg-white shadow' : 'w-2 bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Desktop layout: pinned stage + vertical scroll-scrubbed blur bubbles
  const showcaseColumn = (
    <div
      className={`md:col-span-8 space-y-6 ${
        side === 'left' ? 'md:col-start-5' : 'md:col-start-1'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className={`font-mono text-xs uppercase tracking-widest ${eyebrowClass}`}>
            {eyebrow}
          </span>
          <h3
            id={`${id}-heading`}
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mt-1"
          >
            {title}
          </h3>
        </div>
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

      <div
        className={`rounded-2xl overflow-hidden shadow-2xl aspect-[16/10] ${mockupFrameClass}`}
        style={
          prefersReducedMotion
            ? undefined
            : {
                transform: `translate3d(0, ${(0.5 - stageProgress) * 18}px, 0)`,
                willChange: 'transform',
              }
        }
      >
        <img src={mockupSrc} alt={mockupAlt} className="w-full h-full object-cover" />
      </div>
    </div>
  );

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-heading`}
      className={`relative w-full ${bgClass} ${textClass}`}
    >
      <div className="sticky top-0 h-[100svh] w-full flex items-center px-6 md:px-16 overflow-hidden">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {showcaseColumn}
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
                {renderBubbleCard(bubble, idx, false)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
