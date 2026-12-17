import React, { useEffect, useState } from 'react';

export type AvatarMode = 'waving' | 'pointing-right' | 'pointing-left' | 'idle';

interface InteractiveAvatarProps {
  activeSection: string;
  heroScrollProgress?: number;
}

type SectionKey =
  | 'about'
  | 'intro'
  | 'kavach'
  | 'campus'
  | 'learnopia'
  | 'all-work'
  | 'connect';

interface BubbleWord {
  text: string;
  accent?: boolean;
}

interface AvatarConfig {
  key: SectionKey;
  src: string;
  alt: string;
  side: 'left' | 'right';
  isCircular: boolean;
  accentColor: string;
  tiltDeg: number;
  words: BubbleWord[];
}

const SECTION_ORDER: SectionKey[] = [
  'about',
  'intro',
  'kavach',
  'campus',
  'learnopia',
  'all-work',
  'connect',
];

const AVATAR_CONFIGS: Record<SectionKey, AvatarConfig> = {
  about: {
    key: 'about',
    src: '/avatars/about.png',
    alt: 'Deepak waving hello',
    side: 'right',
    isCircular: false,
    accentColor: '#2261e9',
    tiltDeg: 1.5,
    words: [
      { text: 'Oh' },
      { text: 'hi!' },
      { text: 'Want' },
      { text: 'the' },
      { text: 'tour?', accent: true },
    ],
  },
  intro: {
    key: 'intro',
    src: '/avatars/intro.png',
    alt: 'Deepak pointing right toward intro statement',
    side: 'left',
    isCircular: false,
    accentColor: '#2261e9',
    tiltDeg: -1.8,
    words: [
      { text: "Here's" },
      { text: 'what' },
      { text: 'I' },
      { text: 'build.', accent: true },
    ],
  },
  kavach: {
    key: 'kavach',
    src: '/avatars/kavach.png',
    alt: 'Deepak pointing left toward Kavach 2.0',
    side: 'right',
    isCircular: false,
    accentColor: '#0e6a9b',
    tiltDeg: 1.4,
    words: [],
  },
  campus: {
    key: 'campus',
    src: '/avatars/campus.png',
    alt: 'Deepak pointing right toward Campus Marketplace',
    side: 'left',
    isCircular: false,
    accentColor: '#762ed2',
    tiltDeg: -1.4,
    words: [],
  },
  learnopia: {
    key: 'learnopia',
    src: '/avatars/learnopia.png',
    alt: 'Deepak presenting LearnOpia on the left',
    side: 'right',
    isCircular: false,
    accentColor: '#90661f',
    tiltDeg: 1.4,
    words: [],
  },
  'all-work': {
    key: 'all-work',
    src: '/avatars/all-work.png',
    alt: 'Deepak video-call badge',
    side: 'left',
    isCircular: true,
    accentColor: '#2261e9',
    tiltDeg: 0,
    words: [],
  },
  connect: {
    key: 'connect',
    src: '/avatars/connect.png',
    alt: 'Deepak waving enthusiastically in Connect section',
    side: 'right',
    isCircular: false,
    accentColor: '#2261e9',
    tiltDeg: 1.5,
    words: [
      { text: 'Got' },
      { text: 'a' },
      { text: 'project?' },
      { text: "Let's" },
      { text: 'talk.', accent: true },
    ],
  },
};

const ALL_CONFIGS = SECTION_ORDER.map((k) => AVATAR_CONFIGS[k]);

const DITHER_BG =
  'conic-gradient(#0b0b0c 25%, transparent 0 50%, #0b0b0c 0 75%, transparent 0) 0 0 / 4px 4px';

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(t: number) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

interface PoseLayout {
  x: number;
  bottomOffset: number; // negative hides lower edge beneath viewport bottom
  width: number;
  height: number;
  circleFactor: number; // 0 = real waist-up cutout, 1 = video-call circle
}

function getLayoutForSection(key: SectionKey, vw: number, vh: number): PoseLayout {
  const isMobile = vw < 768;
  const isTablet = vw >= 768 && vw < 1024;
  const sideMargin = isMobile ? 12 : clamp(vw * 0.032, 20, 48);

  // Mobile (< 768px): Use the real waist-up cutout in open bottom space on Hero, Intro & Connect!
  // Only switch to a compact 64px corner badge in Projects & All Work so cards stay clean.
  if (isMobile) {
    const mobileCutoutW = clamp(vw * 0.56, 200, 255);
    const mobileCutoutH = clamp(vh * 0.31, 210, 275);
    const introCutoutW = clamp(vw * 0.50, 175, 225);
    const introCutoutH = clamp(vh * 0.28, 190, 250);
    const connectCutoutW = clamp(vw * 0.48, 170, 215);
    const connectCutoutH = clamp(vh * 0.27, 185, 240);
    const miniBadge = 64;

    if (key === 'about') {
      return {
        x: vw - mobileCutoutW - 8,
        bottomOffset: -14,
        width: mobileCutoutW,
        height: mobileCutoutH,
        circleFactor: 0,
      };
    }

    if (key === 'intro') {
      return {
        x: vw - introCutoutW - 10,
        bottomOffset: -14,
        width: introCutoutW,
        height: introCutoutH,
        circleFactor: 0,
      };
    }

    if (key === 'connect') {
      return {
        x: vw - connectCutoutW - 8,
        bottomOffset: -14,
        width: connectCutoutW,
        height: connectCutoutH,
        circleFactor: 0,
      };
    }

    if (key === 'all-work') {
      return {
        x: vw - 76 - 14,
        bottomOffset: 16,
        width: 76,
        height: 76,
        circleFactor: 1,
      };
    }

    return {
      x: vw - miniBadge - 14,
      bottomOffset: 14,
      width: miniBadge,
      height: miniBadge,
      circleFactor: 1,
    };
  }

  // Tablet & Desktop
  const HIDDEN_BOTTOM = -24;
  const heroW = isTablet ? clamp(vw * 0.42, 300, 420) : clamp(vw * 0.43, 400, 610);
  const heroH = isTablet ? clamp(vh * 0.52, 340, 480) : clamp(vh * 0.66, 380, 620);
  const introW = isTablet ? clamp(vw * 0.28, 220, 300) : clamp(vw * 0.29, 290, 420);
  const introH = isTablet ? clamp(vh * 0.40, 260, 380) : clamp(vh * 0.51, 310, 470);
  const projW = isTablet ? clamp(vw * 0.24, 200, 270) : clamp(vw * 0.25, 260, 365);
  const projH = isTablet ? clamp(vh * 0.36, 240, 340) : clamp(vh * 0.43, 275, 405);
  const connectW = isTablet ? clamp(vw * 0.26, 220, 290) : clamp(vw * 0.28, 285, 400);
  const connectH = isTablet ? clamp(vh * 0.40, 260, 360) : clamp(vh * 0.48, 300, 440);
  const badgeSize = isTablet
    ? clamp(Math.min(vw, vh) * 0.16, 118, 148)
    : clamp(Math.min(vw, vh) * 0.21, 158, 206);

  switch (key) {
    case 'about':
      return {
        x: vw - heroW - Math.max(sideMargin, vw * 0.035),
        bottomOffset: HIDDEN_BOTTOM,
        width: heroW,
        height: heroH,
        circleFactor: 0,
      };
    case 'intro':
      return {
        x: sideMargin,
        bottomOffset: HIDDEN_BOTTOM,
        width: introW,
        height: introH,
        circleFactor: 0,
      };
    case 'kavach':
    case 'learnopia':
      return {
        x: vw - projW - sideMargin,
        bottomOffset: HIDDEN_BOTTOM,
        width: projW,
        height: projH,
        circleFactor: 0,
      };
    case 'campus':
      return {
        x: sideMargin,
        bottomOffset: HIDDEN_BOTTOM,
        width: projW,
        height: projH,
        circleFactor: 0,
      };
    case 'all-work':
      return {
        x: Math.max(24, sideMargin),
        bottomOffset: 28,
        width: badgeSize,
        height: badgeSize,
        circleFactor: 1,
      };
    case 'connect':
      return {
        x: vw - connectW - Math.max(sideMargin, vw * 0.035),
        bottomOffset: HIDDEN_BOTTOM,
        width: connectW,
        height: connectH,
        circleFactor: 0,
      };
  }
}

interface ScrubState {
  layout: PoseLayout;
  weights: Record<SectionKey, number>;
  dominant: SectionKey;
  bubbleVisibility: number;
}

function computeScrubState(vw: number, vh: number, fallbackSection: SectionKey): ScrubState {
  const zeroWeights: Record<SectionKey, number> = {
    about: 0,
    intro: 0,
    kavach: 0,
    campus: 0,
    learnopia: 0,
    'all-work': 0,
    connect: 0,
  };

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    zeroWeights[fallbackSection] = 1;
    return {
      layout: getLayoutForSection(fallbackSection, vw, vh),
      weights: zeroWeights,
      dominant: fallbackSection,
      bubbleVisibility: AVATAR_CONFIGS[fallbackSection].words.length > 0 ? 1 : 0,
    };
  }

  const rects = SECTION_ORDER.map((id) => {
    const el = document.getElementById(id);
    if (!el) return null;
    return { id, rect: el.getBoundingClientRect() };
  }).filter((item): item is { id: SectionKey; rect: DOMRect } => item !== null);

  if (rects.length === 0) {
    zeroWeights[fallbackSection] = 1;
    return {
      layout: getLayoutForSection(fallbackSection, vw, vh),
      weights: zeroWeights,
      dominant: fallbackSection,
      bubbleVisibility: AVATAR_CONFIGS[fallbackSection].words.length > 0 ? 1 : 0,
    };
  }

  let fromKey: SectionKey = rects[0].id;
  let toKey: SectionKey = rects[0].id;
  let t = 0;

  for (let i = 0; i < rects.length - 1; i++) {
    const curr = rects[i];
    const next = rects[i + 1];
    const startEdge = curr.id === 'about' ? vh * 0.98 : vh * 0.92;
    const endEdge = curr.id === 'about' ? vh * 0.08 : vh * 0.16;

    if (next.rect.top <= startEdge && next.rect.top >= endEdge) {
      fromKey = curr.id;
      toKey = next.id;
      t = smoothstep((startEdge - next.rect.top) / (startEdge - endEdge));
      break;
    } else if (next.rect.top < endEdge) {
      fromKey = next.id;
      toKey = next.id;
      t = 0;
    }
  }

  const fromLayout = getLayoutForSection(fromKey, vw, vh);
  const toLayout = getLayoutForSection(toKey, vw, vh);

  const layout: PoseLayout = {
    x: lerp(fromLayout.x, toLayout.x, t),
    bottomOffset: lerp(fromLayout.bottomOffset, toLayout.bottomOffset, t),
    width: lerp(fromLayout.width, toLayout.width, t),
    height: lerp(fromLayout.height, toLayout.height, t),
    circleFactor: lerp(fromLayout.circleFactor, toLayout.circleFactor, t),
  };

  if (fromKey === toKey) {
    zeroWeights[fromKey] = 1;
  } else {
    const fade = smoothstep((t - 0.18) / 0.64);
    zeroWeights[fromKey] = 1 - fade;
    zeroWeights[toKey] = fade;
  }

  const dominant: SectionKey = t > 0.5 ? toKey : fromKey;
  const hasWords = AVATAR_CONFIGS[dominant].words.length > 0;
  let bubbleVisibility = 0;
  if (hasWords) {
    if (fromKey === toKey) {
      bubbleVisibility = 1;
    } else {
      const distFromEdge = dominant === fromKey ? 1 - t * 2.2 : (t - 0.55) * 2.2;
      bubbleVisibility = smoothstep(distFromEdge);
    }
  }

  return { layout, weights: zeroWeights, dominant, bubbleVisibility };
}

export const InteractiveAvatar: React.FC<InteractiveAvatarProps> = ({ activeSection }) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [vw, setVw] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth));
  const [scrub, setScrub] = useState<ScrubState>(() =>
    computeScrubState(
      typeof window === 'undefined' ? 1440 : window.innerWidth,
      typeof window === 'undefined' ? 900 : window.innerHeight,
      (activeSection in AVATAR_CONFIGS ? activeSection : 'about') as SectionKey
    )
  );

  const isMobile = vw < 768;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setVw(w);
      const safeKey = (
        activeSection in AVATAR_CONFIGS ? activeSection : 'about'
      ) as SectionKey;
      setScrub(computeScrubState(w, h, safeKey));
    };

    const schedule = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [activeSection]);

  useEffect(() => {
    if (isMobile || prefersReducedMotion) {
      setParallax({ x: 0, y: 0 });
      return;
    }
    const onMove = (e: MouseEvent) => {
      setParallax({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [isMobile, prefersReducedMotion]);

  const { layout, weights, dominant, bubbleVisibility } = scrub;
  const activeConfig = AVATAR_CONFIGS[dominant];
  const circleFactor = layout.circleFactor;
  const isCircular = circleFactor > 0.5;

  const isRightSide = isMobile ? true : activeConfig.side === 'right';
  const tailLeft = isRightSide ? '68%' : '32%';
  const bubbleOrigin = isRightSide ? '68% 100%' : '32% 100%';
  const borderRadiusPx = circleFactor > 0.01 ? `${Math.round(circleFactor * 50)}%` : '0px';

  // Show speech bubbles on Hero, Intro & Connect (even on mobile — plenty of open room above cutout!)
  const showSpeechBubble =
    activeConfig.words.length > 0 &&
    circleFactor < 0.25 &&
    (!isMobile || dominant === 'about' || dominant === 'intro' || dominant === 'connect');

  const outerStyle: React.CSSProperties = {
    position: 'fixed',
    left: 0,
    bottom: 'env(safe-area-inset-bottom, 0px)',
    width: `${layout.width.toFixed(1)}px`,
    height: `${layout.height.toFixed(1)}px`,
    transform: `translate3d(${layout.x.toFixed(1)}px, ${(-layout.bottomOffset).toFixed(1)}px, 0)`,
    zIndex: 35,
    borderRadius: borderRadiusPx,
    border:
      circleFactor > 0.05
        ? `${isMobile ? 3 : 4}px solid rgba(255, 255, 255, ${circleFactor.toFixed(2)})`
        : 'none',
    background:
      circleFactor > 0.05
        ? `linear-gradient(180deg, rgba(15,23,42,${circleFactor.toFixed(2)}) 0%, rgba(30,41,59,${circleFactor.toFixed(2)}) 50%, rgba(0,71,255,${circleFactor.toFixed(2)}) 100%)`
        : 'transparent',
    boxShadow:
      circleFactor > 0.05
        ? `0 14px 36px rgba(0, 0, 0, ${(0.3 * circleFactor).toFixed(2)}), 0 0 0 3px rgba(0, 71, 255, ${(0.22 * circleFactor).toFixed(2)})`
        : 'none',
    willChange: prefersReducedMotion ? 'auto' : 'transform, width, height',
  };

  const parallaxStyle: React.CSSProperties = {
    transform: prefersReducedMotion
      ? 'none'
      : `translate3d(${(parallax.x * lerp(6, 3, circleFactor)).toFixed(1)}px, ${(
          parallax.y * lerp(4, 2, circleFactor)
        ).toFixed(1)}px, 0)`,
    transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
  };

  return (
    <div style={outerStyle} className="select-none touch-none pointer-events-none">
      {/* Live webcam dot only in circular video-call mode */}
      {circleFactor > 0.3 && (
        <span
          aria-hidden="true"
          style={{ opacity: clamp((circleFactor - 0.3) / 0.7, 0, 1) }}
          className={`absolute z-50 flex items-center justify-center rounded-full bg-white shadow-md ${
            isMobile ? 'right-0 bottom-0 h-4 w-4' : 'right-3.5 bottom-3.5 h-5 w-5'
          }`}
        >
          <span
            className={`rounded-full bg-emerald-500 ${
              prefersReducedMotion ? '' : 'animate-pulse'
            } ${isMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'}`}
          />
        </span>
      )}

      {/* sebg.ch warm paper dithered speech bubble */}
      {showSpeechBubble && (
        <div
          aria-live="polite"
          style={{
            transformOrigin: bubbleOrigin,
            opacity: bubbleVisibility,
            filter:
              !prefersReducedMotion && bubbleVisibility < 0.98
                ? `blur(${((1 - bubbleVisibility) * 5).toFixed(2)}px)`
                : 'none',
            transform: isMobile
              ? `translateY(${((1 - bubbleVisibility) * 8).toFixed(1)}px) scale(${(
                  0.92 +
                  bubbleVisibility * 0.08
                ).toFixed(3)})`
              : `translate(-50%, ${((1 - bubbleVisibility) * 14).toFixed(1)}px) rotate(${(
                  activeConfig.tiltDeg * (0.6 + bubbleVisibility * 0.4)
                ).toFixed(2)}deg) scale(${(0.9 + bubbleVisibility * 0.1).toFixed(3)})`,
            willChange: prefersReducedMotion ? 'auto' : 'opacity, transform, filter',
          }}
          className={`absolute bottom-[calc(100%+8px)] z-50 pointer-events-none ${
            isMobile ? 'right-1' : 'left-1/2 -translate-x-1/2'
          }`}
        >
          <div className="relative isolate">
            <div
              aria-hidden="true"
              style={{ background: DITHER_BG, transform: 'translate(5px, 5px)' }}
              className="absolute inset-0 -z-20 rounded-[18px] md:rounded-[24px]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-[18px] md:rounded-[24px] bg-[#fbfbf8]"
            />
            <div
              style={{
                padding: isMobile ? '9px 14px 10px' : '14px 20px 15px',
                fontSize: isMobile ? '0.88rem' : 'clamp(1rem, 1.4vw, 1.32rem)',
                lineHeight: 1.14,
                letterSpacing: '-0.02em',
              }}
              className="flex flex-wrap items-baseline justify-center gap-x-[0.26em] max-w-[180px] sm:max-w-[270px] md:max-w-[310px] font-semibold text-[#0b0b0c] text-center"
            >
              {activeConfig.words.map((word, idx) => (
                <span
                  key={`${activeConfig.key}-${idx}-${word.text}`}
                  style={{ color: word.accent ? activeConfig.accentColor : '#0b0b0c' }}
                  className="inline-block whitespace-nowrap"
                >
                  {word.text}
                </span>
              ))}
            </div>
            <span
              aria-hidden="true"
              style={{
                left: tailLeft,
                top: 'calc(100% - 2px)',
                width: isMobile ? '16px' : '24px',
                height: isMobile ? '11px' : '16px',
                background: DITHER_BG,
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                transform: 'translate(calc(-50% + 5px), 5px)',
              }}
              className="absolute -z-20 pointer-events-none"
            />
            <span
              aria-hidden="true"
              style={{
                left: tailLeft,
                top: 'calc(100% - 2px)',
                width: isMobile ? '16px' : '24px',
                height: isMobile ? '11px' : '16px',
                backgroundColor: '#fbfbf8',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                transform: 'translateX(-50%)',
              }}
              className="absolute -z-10 pointer-events-none"
            />
          </div>
        </div>
      )}

      {/* Preloaded cutouts crossfaded smoothly; inactive imgs aria-hidden */}
      <div
        className="relative h-full w-full"
        style={{
          ...parallaxStyle,
          overflow: circleFactor > 0.15 ? 'hidden' : 'visible',
          borderRadius: borderRadiusPx,
        }}
      >
        {ALL_CONFIGS.map((item) => {
          const w = weights[item.key] ?? 0;
          const isDominant = item.key === dominant;
          const useCircleCrop = isCircular;
          return (
            <img
              key={item.key}
              src={item.src}
              alt={isDominant ? item.alt : ''}
              aria-hidden={!isDominant}
              loading="eager"
              decoding="async"
              draggable={false}
              style={{
                opacity: w,
                transform: prefersReducedMotion
                  ? 'none'
                  : `translate3d(0, ${((1 - w) * 8).toFixed(1)}px, 0) scale(${(
                      0.96 +
                      w * 0.04
                    ).toFixed(3)})`,
                willChange: prefersReducedMotion ? 'auto' : 'opacity, transform',
              }}
              className={`absolute inset-0 h-full w-full select-none ${
                item.isCircular && useCircleCrop
                  ? 'object-cover object-top scale-[1.06]'
                  : 'object-contain object-bottom'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
