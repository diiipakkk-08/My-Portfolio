import React, { useEffect, useMemo, useState } from 'react';

export type AvatarMode = 'waving' | 'pointing-right' | 'pointing-left' | 'idle';

interface InteractiveAvatarProps {
  activeSection: string;
  heroScrollProgress?: number; // 0 (top of hero) to 1 (docked into section 2)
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
  mode: AvatarMode;
  side: 'left' | 'right';
  isCircular: boolean;
  accentColor: string;
  tiltDeg: number;
  words: BubbleWord[];
}

const AVATAR_CONFIGS: Record<SectionKey, AvatarConfig> = {
  about: {
    key: 'about',
    src: '/avatars/about.png',
    alt: 'Deepak waving hello',
    mode: 'waving',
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
    mode: 'pointing-right',
    side: 'left',
    isCircular: false,
    accentColor: '#2261e9',
    tiltDeg: -1.8,
    words: [
      { text: "Here's" },
      { text: 'what' },
      { text: 'I' },
      { text: 'love' },
      { text: 'building.', accent: true },
    ],
  },
  kavach: {
    key: 'kavach',
    src: '/avatars/kavach.png',
    alt: 'Deepak pointing left toward Kavach 2.0',
    mode: 'pointing-left',
    side: 'right',
    isCircular: false,
    accentColor: '#0e6a9b',
    tiltDeg: 1.6,
    words: [
      { text: 'Kavach' },
      { text: '2.0:' },
      { text: 'on-device', accent: true },
      { text: 'privacy.', accent: true },
    ],
  },
  campus: {
    key: 'campus',
    src: '/avatars/campus.png',
    alt: 'Deepak pointing right toward Campus Marketplace',
    mode: 'pointing-right',
    side: 'left',
    isCircular: false,
    accentColor: '#762ed2',
    tiltDeg: -1.6,
    words: [
      { text: 'Built' },
      { text: 'for' },
      { text: 'student', accent: true },
      { text: 'commerce.', accent: true },
    ],
  },
  learnopia: {
    key: 'learnopia',
    src: '/avatars/learnopia.png',
    alt: 'Deepak presenting LearnOpia on the left',
    mode: 'pointing-left',
    side: 'right',
    isCircular: false,
    accentColor: '#90661f',
    tiltDeg: 1.5,
    words: [
      { text: 'Focused,' },
      { text: 'distraction-free', accent: true },
      { text: 'LMS.' },
    ],
  },
  'all-work': {
    key: 'all-work',
    src: '/avatars/all-work.png',
    alt: 'Deepak portrait badge',
    mode: 'idle',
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
    mode: 'waving',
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

const ALL_CONFIGS = Object.values(AVATAR_CONFIGS);

// Exact sebg.ch 4x4 checkerboard dither halftone pattern
const DITHER_BG =
  'conic-gradient(#0b0b0c 25%, transparent 0 50%, #0b0b0c 0 75%, transparent 0) 0 0 / 4px 4px';

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

export const InteractiveAvatar: React.FC<InteractiveAvatarProps> = ({
  activeSection,
  heroScrollProgress = 0,
}) => {
  const [bubbleConfig, setBubbleConfig] = useState<AvatarConfig>(AVATAR_CONFIGS.about);
  const [bubbleShown, setBubbleShown] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState(() => ({
    w: typeof window === 'undefined' ? 1440 : window.innerWidth,
    h: typeof window === 'undefined' ? 900 : window.innerHeight,
  }));

  const isHero = activeSection === 'about';
  const p = clamp(heroScrollProgress, 0, 1);

  const safeSection: SectionKey =
    activeSection in AVATAR_CONFIGS ? (activeSection as SectionKey) : 'about';

  // Switch seamlessly from waving -> pointing-right halfway through the hero scroll
  const activeKey: SectionKey = useMemo(() => {
    if (isHero && p > 0.48) return 'intro';
    return safeSection;
  }, [isHero, p, safeSection]);

  const config = AVATAR_CONFIGS[activeKey];
  const isCircular = safeSection === 'all-work';
  const isConnect = safeSection === 'connect';

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setParallax({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Re-trigger staggered word-by-word bubble animation on every section change
  useEffect(() => {
    const next = AVATAR_CONFIGS[safeSection];
    if (next.words.length === 0 || isCircular) {
      setBubbleShown(false);
      return;
    }

    setBubbleShown(false);
    const timer = window.setTimeout(() => {
      setBubbleConfig(next);
      setBubbleShown(true);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [safeSection, isCircular]);

  // Distinct sebg.ch-inspired size ratios across sections
  const vw = viewport.w;
  const vh = viewport.h;
  const sideMargin = clamp(vw * 0.032, 20, 48);

  const heroW = clamp(vw * 0.43, 380, 620);
  const heroH = clamp(vh * 0.67, 360, 630);

  const introW = clamp(vw * 0.29, 300, 430);
  const introH = clamp(vh * 0.52, 320, 480);

  const projW = clamp(vw * 0.255, 270, 380);
  const projH = clamp(vh * 0.45, 285, 420);

  const connectW = clamp(vw * 0.285, 290, 410);
  const connectH = clamp(vh * 0.49, 310, 450);

  const badgeSize = clamp(Math.min(vw, vh) * 0.145, 112, 132);

  // Lower white edge of every waist-up cutout is ALWAYS hidden beneath the viewport bottom
  const HIDDEN_BOTTOM_OFFSET = -22;

  let width = projW;
  let height = projH;
  let targetX = sideMargin;
  let bottomOffset = HIDDEN_BOTTOM_OFFSET;

  if (isHero) {
    const startX = vw - heroW - Math.max(sideMargin, vw * 0.035);
    const endX = sideMargin;
    const ease = p * p * (3 - 2 * p);
    width = heroW + (introW - heroW) * ease;
    height = heroH + (introH - heroH) * ease;
    targetX = startX + (endX - startX) * ease;
    bottomOffset = HIDDEN_BOTTOM_OFFSET;
  } else if (safeSection === 'intro') {
    width = introW;
    height = introH;
    targetX = sideMargin;
    bottomOffset = HIDDEN_BOTTOM_OFFSET;
  } else if (isCircular) {
    width = badgeSize;
    height = badgeSize;
    targetX = Math.max(24, sideMargin);
    bottomOffset = 28;
  } else if (isConnect) {
    width = connectW;
    height = connectH;
    targetX = vw - connectW - Math.max(sideMargin, vw * 0.035);
    bottomOffset = HIDDEN_BOTTOM_OFFSET;
  } else if (config.side === 'right') {
    targetX = vw - width - sideMargin;
    bottomOffset = HIDDEN_BOTTOM_OFFSET;
  } else {
    targetX = sideMargin;
    bottomOffset = HIDDEN_BOTTOM_OFFSET;
  }

  const isScrubbingHero = isHero && p > 0 && p < 1;

  const showBubble =
    bubbleShown &&
    bubbleConfig.words.length > 0 &&
    !isCircular &&
    (!isHero || p < 0.72);

  const outerStyle: React.CSSProperties = {
    position: 'fixed',
    left: 0,
    bottom: 0,
    width: `${width}px`,
    height: `${height}px`,
    // Pure GPU translate3d: X glides smoothly, Y pushes bottom edge beneath viewport
    transform: `translate3d(${targetX}px, ${-bottomOffset}px, 0)`,
    zIndex: 40,
    borderRadius: isCircular ? '9999px' : '0px',
    transition: isScrubbingHero
      ? 'border-radius 0.4s ease, background-color 0.4s ease, box-shadow 0.4s ease'
      : 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), width 0.66s cubic-bezier(0.22, 1, 0.36, 1), height 0.66s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.5s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.45s ease, box-shadow 0.45s ease',
    willChange: 'transform, width, height',
  };

  const parallaxStyle: React.CSSProperties = {
    transform: isCircular
      ? 'none'
      : `translate3d(${parallax.x * 6}px, ${parallax.y * 4}px, 0)`,
    transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
  };

  // Tail points naturally toward the avatar's head from either side
  const isRightSide = config.side === 'right';
  const tailLeft = isRightSide ? '68%' : '32%';
  const bubbleOrigin = isRightSide ? '68% 100%' : '32% 100%';

  return (
    <div
      style={outerStyle}
      className={`select-none touch-none pointer-events-none ${
        isCircular ? 'border-[3px] border-white bg-[#0047FF] shadow-2xl overflow-hidden' : ''
      }`}
    >
      {/* sebg.ch-style warm paper speech bubble with 4x4 dithered offset shadow & word-by-word reveal */}
      <div
        aria-live="polite"
        style={{
          transformOrigin: bubbleOrigin,
          transform: showBubble
            ? `translate(-50%, 0) rotate(${bubbleConfig.tiltDeg}deg) scale(1)`
            : `translate(-50%, 10px) rotate(${bubbleConfig.tiltDeg * 1.8}deg) scale(0.86)`,
          opacity: showBubble ? 1 : 0,
          transition:
            'transform 0.48s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.28s ease',
        }}
        className="absolute bottom-[calc(100%+12px)] left-1/2 z-50 pointer-events-none"
      >
        <div className="relative isolate">
          {/* Offset dithered halftone shadow (body) */}
          <div
            aria-hidden="true"
            style={{
              background: DITHER_BG,
              transform: 'translate(6px, 6px)',
            }}
            className="absolute inset-0 -z-20 rounded-[24px]"
          />

          {/* Warm paper fill (body) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-[24px] bg-[#fbfbf8]"
          />

          {/* Word-by-word staggered text */}
          <div
            style={{
              padding: '14px 20px 15px',
              fontSize: 'clamp(1rem, 1.4vw, 1.32rem)',
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
            }}
            className="flex flex-wrap items-baseline justify-center gap-x-[0.28em] max-w-[270px] sm:max-w-[310px] font-semibold text-[#0b0b0c] text-center"
          >
            {bubbleConfig.words.map((word, idx) => (
              <span
                key={`${bubbleConfig.key}-${idx}-${word.text}`}
                style={{
                  color: word.accent ? bubbleConfig.accentColor : '#0b0b0c',
                  opacity: showBubble ? 1 : 0,
                  transform: showBubble ? 'translateY(0px)' : 'translateY(8px)',
                  transition: `opacity 0.28s ease ${showBubble ? idx * 55 : 0}ms, transform 0.36s cubic-bezier(0.22, 1, 0.36, 1) ${showBubble ? idx * 55 : 0}ms`,
                }}
                className="inline-block whitespace-nowrap"
              >
                {word.text}
              </span>
            ))}
          </div>

          {/* Offset dithered halftone shadow (tail) */}
          <span
            aria-hidden="true"
            style={{
              left: tailLeft,
              top: 'calc(100% - 2px)',
              width: '24px',
              height: '16px',
              background: DITHER_BG,
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              transform: 'translate(calc(-50% + 6px), 6px)',
            }}
            className="absolute -z-20 pointer-events-none"
          />

          {/* Warm paper triangle tail */}
          <span
            aria-hidden="true"
            style={{
              left: tailLeft,
              top: 'calc(100% - 2px)',
              width: '24px',
              height: '16px',
              backgroundColor: '#fbfbf8',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              transform: 'translateX(-50%)',
            }}
            className="absolute -z-10 pointer-events-none"
          />
        </div>
      </div>

      {/* Stacked preloaded bottom-trimmed cutouts for crisp crossfades */}
      <div className="relative h-full w-full" style={parallaxStyle}>
        {ALL_CONFIGS.map((item) => {
          const isActive = item.key === activeKey;
          return (
            <img
              key={item.key}
              src={item.src}
              alt={item.alt}
              loading="eager"
              decoding="async"
              draggable={false}
              style={{
                opacity: isActive ? 1 : 0,
                transform: isActive
                  ? 'translate3d(0, 0, 0) scale(1)'
                  : 'translate3d(0, 12px, 0) scale(0.96)',
                transition:
                  'opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.44s cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity, transform',
              }}
              className={`absolute inset-0 h-full w-full select-none ${
                isCircular
                  ? 'object-cover object-top scale-110'
                  : 'object-contain object-bottom'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
