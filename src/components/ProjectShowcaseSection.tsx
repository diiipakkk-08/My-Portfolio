import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { BlueprintGridBg } from './BlueprintGridBg';

export interface TourBubbleItem {
  eyebrow: string;
  text: string;
  highlight?: string;
}

export interface ProjectShowcaseSectionProps {
  id: string;
  bgClass: string;
  textClass?: string;
  /** Controls grid contrast: 'dark' for navy/purple, 'light' for yellow/white */
  gridVariant?: 'dark' | 'light';
  eyebrow: string;
  eyebrowClass: string;
  title: string;
  href: string;
  buttonClass: string;
  mockupSrc: string;
  mockupAlt: string;
  /** Optional real mobile screenshot tucked over the bottom-right corner (Option B) */
  mobileMockupSrc?: string;
  mobileMockupAlt?: string;
  /** Optional YouTube walkthrough video link + thumbnail floating bottom-left (Option B) */
  videoUrl?: string;
  videoThumbSrc?: string;
  videoLabel?: string;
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
 * Option B project showcase with consistent BlueprintGridBg across every section:
 * - Real desktop screenshot in crisp browser chrome
 * - Optional overlapping real mobile phone screenshot (bottom-right)
 * - Optional floating clickable YouTube walkthrough thumbnail card (bottom-left)
 */
export const ProjectShowcaseSection: React.FC<ProjectShowcaseSectionProps> = ({
  id,
  bgClass,
  textClass = 'text-white',
  gridVariant,
  eyebrow,
  eyebrowClass,
  title,
  href,
  buttonClass,
  mockupSrc,
  mockupAlt,
  mobileMockupSrc,
  mobileMockupAlt,
  videoUrl,
  videoThumbSrc,
  videoLabel = '2 min walkthrough',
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

  const [bubbleStates, setBubbleStates] = useState(() =>
    bubbles.map(() => ({ opacity: 1, blur: 0, scale: 1, wordProgress: 1, tilt: 0 }))
  );
  const [stageProgress, setStageProgress] = useState(0);
  const [showDemoHint, setShowDemoHint] = useState(false);

  // Infer grid contrast automatically for LearnOpia (yellow) vs Kavach/Campus (dark)
  const resolvedGridVariant: 'dark' | 'light' =
    gridVariant ?? (id === 'learnopia' ? 'light' : 'dark');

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

  const mobileAvatarSide: 'left' | 'right' = id === 'campus' ? 'right' : 'left';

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
  }, [bubbles, side, isDesktop, mobileAvatarSide, prefersReducedMotion]);

  const renderMobilePlaceholder = (compact: boolean) => {
    const palettes: Record<string, { bg: string; chipBg: string; chipText: string; bar: string; headline: string; sub: string; rows: string[] }> = {
      kavach: {
        bg: 'bg-[#F4F7F3] text-[#1E2924]',
        chipBg: 'bg-[#35584B] text-white',
        chipText: 'ON DEVICE',
        bar: 'bg-[#35584B]',
        headline: 'Inspect before sharing.',
        sub: 'EXIF & local AI scan',
        rows: ['GPS Metadata', 'Sensitive Text', 'Cloud Upload: Off'],
      },
      campus: {
        bg: 'bg-[#FBF7F2] text-[#332A25]',
        chipBg: 'bg-[#6C5CE7] text-white',
        chipText: 'CAMPUS',
        bar: 'bg-[#6C5CE7]',
        headline: 'Student finds nearby.',
        sub: 'Verified peer trade',
        rows: ['Textbooks', 'Calculators', 'Lab Essentials'],
      },
      learnopia: {
        bg: 'bg-[#F6F4FA] text-[#282430]',
        chipBg: 'bg-[#10131C] text-[#FFE600]',
        chipText: 'ANDROID',
        bar: 'bg-[#6E5C8C]',
        headline: 'Study offline in sync.',
        sub: 'Calm course queue',
        rows: ['DSA Notes', 'Web Systems', 'Quick Revision'],
      },
    };
    const p = palettes[id] ?? palettes.kavach;

    return (
      <div className={`h-full w-full flex flex-col justify-between ${compact ? 'p-2 text-[6.5px] pt-4' : 'p-3.5 text-[9px] pt-5'} ${p.bg}`}>
        <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
          <div className="flex items-center justify-between">
            <span className="font-bold opacity-60">9:41</span>
            <span className={`px-1.5 py-0.5 rounded-full font-mono font-bold tracking-wider ${compact ? 'text-[5px]' : 'text-[6.5px]'} ${p.chipBg}`}>
              {p.chipText}
            </span>
          </div>
          <div className={`font-black leading-[1.08] tracking-tight pt-0.5 ${compact ? 'text-[9.5px]' : 'text-[14px]'}`}>
            {p.headline}
          </div>
          <p className="opacity-65 leading-tight">{p.sub}</p>
        </div>
        <div className={compact ? 'space-y-1 pt-1' : 'space-y-1.5 pt-2'}>
          {(compact ? p.rows.slice(0, 2) : p.rows).map((row) => (
            <div key={row} className={`flex items-center gap-1 rounded-md bg-white/85 shadow-sm border border-black/5 ${compact ? 'px-1.5 py-1' : 'px-2 py-1.5 rounded-lg gap-1.5'}`}>
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${p.bar}`} />
              <span className="font-semibold truncate">{row}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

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
      {/* Real Desktop Screenshot in crisp browser frame */}
      <div
        className={`rounded-2xl overflow-hidden shadow-2xl border border-black/15 bg-white ${mockupFrameClass}`}
      >
        <div className="flex items-center gap-1.5 px-3 py-2 bg-neutral-900/95 border-b border-white/10">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300/90" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
          <span className="ml-2 text-[10px] font-mono text-white/50 truncate">{title}</span>
        </div>
        <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100">
          <img src={mockupSrc} alt={mockupAlt} className="w-full h-full object-cover object-top" />
        </div>
      </div>

      {/* Overlapping Mobile Phone Frame (bottom-right) — matches Option B */}
      <div
        className={`absolute z-20 rounded-[1.45rem] bg-[#111214] p-[5px] shadow-[0_22px_50px_rgba(0,0,0,0.42)] ring-1 ring-white/25 ${
          compact
            ? '-right-1 -bottom-6 w-[25%] min-w-[82px] max-w-[106px]'
            : '-right-3 md:-right-5 -bottom-10 w-[21%] min-w-[126px] max-w-[172px]'
        }`}
      >
        <div className="relative overflow-hidden rounded-[1.1rem] aspect-[9/19] bg-neutral-900">
          <span
            aria-hidden="true"
            className={`absolute left-1/2 top-1.5 z-10 -translate-x-1/2 rounded-full bg-[#111214] ${compact ? 'h-2 w-8' : 'h-3 w-12'}`}
          />
          {mobileMockupSrc ? (
            <img
              src={mobileMockupSrc}
              alt={mobileMockupAlt ?? `${title} mobile view`}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            renderMobilePlaceholder(compact)
          )}
        </div>
      </div>

      {/* Floating YouTube Walkthrough Play Thumbnail Card (bottom-left) — matches Option B */}
      {videoUrl ? (
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Watch ${title} walkthrough video on YouTube`}
          className={`group absolute z-20 isolate focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF] rounded-xl ${
            compact ? '-left-1 -bottom-5 w-[136px]' : '-left-2 md:-left-4 -bottom-8 w-[192px] md:w-[218px]'
          }`}
        >
          <div className="relative overflow-hidden rounded-xl border-2 border-white bg-neutral-900 aspect-video shadow-[0_14px_34px_rgba(0,0,0,0.38)]">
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
      ) : (
        <div
          className={`absolute z-20 ${
            compact ? '-left-1 -bottom-5 w-[136px]' : '-left-2 md:-left-4 -bottom-8 w-[192px] md:w-[218px]'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setShowDemoHint(true);
              window.setTimeout(() => setShowDemoHint(false), 2600);
            }}
            aria-label={`${title} walkthrough video coming soon`}
            className="group relative block w-full isolate rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE600]"
          >
            <div className="relative overflow-hidden rounded-xl border-2 border-white bg-neutral-900 aspect-video shadow-[0_14px_34px_rgba(0,0,0,0.38)]">
              <img
                src={videoThumbSrc ?? mockupSrc}
                alt=""
                className="w-full h-full object-cover opacity-75 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/28 to-transparent flex flex-col items-center justify-center p-2">
                <span className="inline-flex h-8 w-11 md:h-9 md:w-12 items-center justify-center rounded-lg bg-[#FF0000] text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
                  <Play size={16} fill="currentColor" aria-hidden="true" />
                </span>
                <span className="mt-1.5 text-[10px] md:text-[11px] font-bold text-white tracking-tight">
                  {showDemoHint ? 'Video link coming soon' : videoLabel}
                </span>
              </div>
            </div>
          </button>
        </div>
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
    const words = bubble.text.split(' ');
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
          className="absolute inset-0 -z-10 rounded-[20px] md:rounded-[24px] bg-[#fbfbf8]"
        />

        <div className="px-4 py-3.5 sm:px-6 sm:py-5 text-left space-y-1.5">
          <span
            style={{ color: accentColor }}
            className="block font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
          >
            {bubble.eyebrow}
          </span>
          <p
            style={{
              fontSize: mobileMode ? '0.96rem' : 'clamp(1.02rem, 1.38vw, 1.3rem)',
              lineHeight: 1.22,
              letterSpacing: '-0.02em',
            }}
            className="font-semibold text-[#0b0b0c] flex flex-wrap gap-x-[0.26em] gap-y-[0.06em]"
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
                backgroundColor: '#fbfbf8',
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
                backgroundColor: '#fbfbf8',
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

  if (!isDesktop) {
    return (
      <section
        id={id}
        ref={sectionRef}
        aria-labelledby={`${id}-heading`}
        className={`relative w-full ${bgClass} ${textClass}`}
      >
        <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-start px-5 pt-10 overflow-hidden">
          <BlueprintGridBg variant={resolvedGridVariant} />
          <div className="relative z-10 w-full max-w-lg mx-auto space-y-4">
            <div>
              <h3
                id={`${id}-heading`}
                className="text-[2.15rem] font-black tracking-tight leading-[1.02]"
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
      <div className="sticky top-0 h-[100svh] w-full flex items-center px-6 md:px-16 overflow-hidden">
        <BlueprintGridBg variant={resolvedGridVariant} />
        <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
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

            {renderDeviceStage(false)}
          </div>
        </div>
      </div>

      <div className="relative -mt-[100svh] pt-[54svh] pb-[48svh] pointer-events-none z-30 px-6 md:px-16">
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
                className="min-h-[40svh] flex items-center"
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
