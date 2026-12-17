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
    tiltDeg: 1.4,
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
    tiltDeg: -1.6,
    words: [],
  },
  kavach: {
    key: 'kavach',
    src: '/avatars/kavach.png',
    alt: 'Deepak talking about Kavach 2.0',
    side: 'right',
    isCircular: false,
    accentColor: '#0e6a9b',
    tiltDeg: 1.4,
    words: [],
  },
  campus: {
    key: 'campus',
    src: '/avatars/campus.png',
    alt: 'Deepak talking about Campus Marketplace',
    side: 'left',
    isCircular: false,
    accentColor: '#762ed2',
    tiltDeg: -1.4,
    words: [],
  },
  learnopia: {
    key: 'learnopia',
    src: '/avatars/learnopia.png',
    alt: 'Deepak talking about LearnOpia',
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
    alt: 'Deepak waving in Connect section',
    side: 'right',
    isCircular: false,
    accentColor: '#2261e9',
    tiltDeg: 1.2,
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

// High-contrast marker-pen trail color matched to each section background
const STORY_LINE_COLOR: Record<SectionKey, string> = {
  about: '#ffffff',      // White marker on Electric Blue
  intro: '#0b0b0c',      // Black marker on White
  kavach: '#ffffff',     // White marker on Deep Navy
  campus: '#ffffff',     // White marker on Purple
  learnopia: '#0b0b0c',  // Black marker on Bold Yellow
  'all-work': '#0b0b0c', // Black marker on Light Grey
  connect: '#ffffff',    // White marker on Obsidian Black
};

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
  bottomOffset: number;
  width: number;
  height: number;
  circleFactor: number;
}

function getLayoutForSection(key: SectionKey, vw: number, vh: number): PoseLayout {
  const isMobile = vw < 768;
  const isTablet = vw >= 768 && vw < 1024;
  const sideMargin = isMobile ? 10 : clamp(vw * 0.032, 20, 48);

  if (isMobile) {
    // Bold hero cutout filling lower half cleanly beneath the high-up punchline
    const heroW = clamp(vw * 0.78, 285, 355);
    const heroH = clamp(vh * 0.42, 300, 390);

    // Pointing-UP cutout on the RIGHT side of the white Intro section
    const introW = clamp(vw * 0.62, 225, 280);
    const introH = clamp(vh * 0.33, 235, 300);

    // Enlarged narrator cutouts in project chapters (#kavach, #campus, #learnopia)
    const projW = clamp(vw * 0.52, 185, 235);
    const projH = clamp(vh * 0.34, 240, 295);

    // Larger circular video-call cam view in #all-work
    const workBadge = clamp(vw * 0.40, 152, 182);

    // Larger waving cutout on the RIGHT side of #connect
    const connectW = clamp(vw * 0.64, 230, 285);
    const connectH = clamp(vh * 0.39, 275, 345);

    switch (key) {
      case 'about':
        return {
          x: (vw - heroW) / 2,
          bottomOffset: -18,
          width: heroW,
          height: heroH,
          circleFactor: 0,
        };
      case 'intro':
        return {
          x: vw - introW - 4,
          bottomOffset: -16,
          width: introW,
          height: introH,
          circleFactor: 0,
        };
      case 'kavach':
      case 'learnopia':
        return {
          x: -10,
          bottomOffset: -14,
          width: projW,
          height: projH,
          circleFactor: 0,
        };
      case 'campus':
        return {
          x: vw - projW + 10,
          bottomOffset: -14,
          width: projW,
          height: projH,
          circleFactor: 0,
        };
      case 'all-work':
        return {
          x: 14,
          bottomOffset: 20,
          width: workBadge,
          height: workBadge,
          circleFactor: 1,
        };
      case 'connect':
        return {
          x: vw - connectW - 2,
          bottomOffset: -18,
          width: connectW,
          height: connectH,
          circleFactor: 0,
        };
    }
  }

  // Tablet & Desktop (100% unchanged)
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
    ? clamp(Math.min(vw, vh) * 0.17, 126, 156)
    : clamp(Math.min(vw, vh) * 0.22, 168, 214);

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

interface SectionBounds {
  id: SectionKey;
  top: number;
  height: number;
}

interface ScrubState {
  layout: PoseLayout;
  weights: Record<SectionKey, number>;
  dominant: SectionKey;
  bubbleVisibility: number;
  scrollY: number;
  sectionBounds: SectionBounds[];
}

function buildSmoothCurvePath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    // Catmull-Rom to cubic Bezier conversion for fluid marker-pen curves
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function buildTrailPath(bounds: SectionBounds[], vw: number, vh: number): string {
  if (bounds.length === 0) return '';
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < bounds.length; i++) {
    const sec = bounds[i];
    const pose = getLayoutForSection(sec.id, vw, vh);
    const centerX = pose.x + pose.width * 0.5;
    const avatarAnchorOffset = vh - pose.bottomOffset - pose.height * 0.44;
    const sway = vw < 768 ? 26 : 58;
    const swayDir = i % 2 === 0 ? -1 : 1;

    if (i === 0) {
      // Start smoothly near the top/middle of the Hero avatar
      pts.push({ x: clamp(centerX, 24, vw - 24), y: sec.top + Math.min(sec.height * 0.58, avatarAnchorOffset) });
    } else if (sec.height > vh * 1.15) {
      // Taller pinned sections: add gentle organic curve waypoints so it reads like a hand-drawn marker trail
      pts.push({
        x: clamp(centerX + sway * swayDir * 0.65, 24, vw - 24),
        y: sec.top + sec.height * 0.24,
      });
      pts.push({
        x: clamp(centerX - sway * swayDir * 0.5, 24, vw - 24),
        y: sec.top + sec.height * 0.56,
      });
      pts.push({
        x: clamp(centerX, 24, vw - 24),
        y: sec.top + sec.height * 0.84,
      });
    } else {
      pts.push({
        x: clamp(centerX + sway * swayDir * 0.4, 24, vw - 24),
        y: sec.top + sec.height * 0.52,
      });
      pts.push({
        x: clamp(centerX, 24, vw - 24),
        y: sec.top + Math.min(sec.height * 0.86, sec.height - 20),
      });
    }
  }

  return buildSmoothCurvePath(pts);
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
      scrollY: 0,
      sectionBounds: [],
    };
  }

  const scrollY = window.scrollY;
  const rects = SECTION_ORDER.map((id) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { id, rect };
  }).filter((item): item is { id: SectionKey; rect: DOMRect } => item !== null);

  const sectionBounds: SectionBounds[] = rects.map(({ id, rect }) => ({
    id,
    top: rect.top + scrollY,
    height: rect.height,
  }));

  if (rects.length === 0) {
    zeroWeights[fallbackSection] = 1;
    return {
      layout: getLayoutForSection(fallbackSection, vw, vh),
      weights: zeroWeights,
      dominant: fallbackSection,
      bubbleVisibility: AVATAR_CONFIGS[fallbackSection].words.length > 0 ? 1 : 0,
      scrollY,
      sectionBounds,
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

  return { layout, weights: zeroWeights, dominant, bubbleVisibility, scrollY, sectionBounds };
}

export const InteractiveAvatar: React.FC<InteractiveAvatarProps> = ({ activeSection }) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [vw, setVw] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth));
  const [vh, setVh] = useState(() => (typeof window === 'undefined' ? 900 : window.innerHeight));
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
      setVh(h);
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

  const { layout, weights, dominant, bubbleVisibility, scrollY, sectionBounds } = scrub;
  const activeConfig = AVATAR_CONFIGS[dominant];
  const circleFactor = layout.circleFactor;
  const isCircular = circleFactor > 0.5;

  const isConnectSideBubble = isMobile && dominant === 'connect';
  const isRightSide = activeConfig.side === 'right';
  const tailLeft = isMobile && dominant === 'about' ? '50%' : isRightSide ? '68%' : '32%';
  const bubbleOrigin = isConnectSideBubble
    ? '100% 70%'
    : isMobile && dominant === 'about'
      ? '50% 100%'
      : isRightSide
        ? '68% 100%'
        : '32% 100%';
  const borderRadiusPx = circleFactor > 0.01 ? `${Math.round(circleFactor * 50)}%` : '0px';

  const showSpeechBubble = activeConfig.words.length > 0 && circleFactor < 0.25;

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
        ? `3.5px solid rgba(255, 255, 255, ${circleFactor.toFixed(2)})`
        : 'none',
    background:
      circleFactor > 0.05
        ? `linear-gradient(180deg, rgba(15,23,42,${circleFactor.toFixed(2)}) 0%, rgba(30,41,59,${circleFactor.toFixed(2)}) 50%, rgba(0,71,255,${circleFactor.toFixed(2)}) 100%)`
        : 'transparent',
    boxShadow:
      circleFactor > 0.05
        ? `0 16px 40px rgba(0, 0, 0, ${(0.3 * circleFactor).toFixed(2)}), 0 0 0 3px rgba(0, 71, 255, ${(0.22 * circleFactor).toFixed(2)})`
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

  // Document-space curved marker-pen trail clipped live behind the moving avatar
  const trailPath = buildTrailPath(sectionBounds, vw, vh);
  const revealDocY = Math.max(
    0,
    scrollY + vh - layout.bottomOffset - layout.height * (isCircular ? 0.5 : 0.44)
  );
  const maxDocHeight =
    sectionBounds.length > 0
      ? sectionBounds[sectionBounds.length - 1].top +
        sectionBounds[sectionBounds.length - 1].height
      : vh;

  return (
    <>
      {/* Continuous curved marker-pen trail switching cleanly between white & black per section */}
      {trailPath && (
        <svg
          aria-hidden="true"
          className="fixed inset-0 h-[100svh] w-screen pointer-events-none"
          style={{ zIndex: 25, overflow: 'visible' }}
        >
          <defs>
            <clipPath id="marker-trail-reveal">
              <rect x={0} y={0} width={vw} height={Math.min(revealDocY, maxDocHeight)} />
            </clipPath>
            {sectionBounds.map((sec) => (
              <clipPath key={`clip-${sec.id}`} id={`marker-sec-${sec.id}`}>
                <rect x={0} y={sec.top} width={vw} height={sec.height + 1} />
              </clipPath>
            ))}
          </defs>
          <g transform={`translate(0, ${(-scrollY).toFixed(1)})`}>
            <g clipPath="url(#marker-trail-reveal)">
              {sectionBounds.map((sec) => (
                <path
                  key={`trail-${sec.id}`}
                  d={trailPath}
                  clipPath={`url(#marker-sec-${sec.id})`}
                  fill="none"
                  stroke={STORY_LINE_COLOR[sec.id]}
                  strokeWidth={isMobile ? 4 : 5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={0.82}
                />
              ))}
            </g>
          </g>
        </svg>
      )}

      <div style={outerStyle} className="select-none touch-none pointer-events-none">
        {/* Live webcam dot strictly in All Work circular badge */}
        {circleFactor > 0.35 && (
          <span
            aria-hidden="true"
            style={{ opacity: clamp((circleFactor - 0.35) / 0.65, 0, 1) }}
            className="absolute right-1.5 bottom-1.5 md:right-3 md:bottom-3 z-50 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-md"
          >
            <span
              className={`h-3 w-3 rounded-full bg-emerald-500 ${
                prefersReducedMotion ? '' : 'animate-pulse'
              }`}
            />
          </span>
        )}

        {/* sebg.ch warm-paper speech bubble: above head on Hero/desktop, LEFT side-tailed on mobile Connect */}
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
              transform: isConnectSideBubble
                ? `translate3d(${((1 - bubbleVisibility) * 10).toFixed(1)}px, 0, 0) scale(${(
                    0.92 +
                    bubbleVisibility * 0.08
                  ).toFixed(3)})`
                : `translate(-50%, ${((1 - bubbleVisibility) * 12).toFixed(1)}px) rotate(${(
                    (isMobile ? 0 : activeConfig.tiltDeg) * (0.6 + bubbleVisibility * 0.4)
                  ).toFixed(2)}deg) scale(${(0.9 + bubbleVisibility * 0.1).toFixed(3)})`,
              willChange: prefersReducedMotion ? 'auto' : 'opacity, transform, filter',
            }}
            className={
              isConnectSideBubble
                ? 'absolute right-[calc(100%+6px)] bottom-[38%] z-50 pointer-events-none'
                : 'absolute bottom-[calc(100%+10px)] left-1/2 z-50 pointer-events-none'
            }
          >
            <div className="relative isolate">
              <div
                aria-hidden="true"
                style={{ background: DITHER_BG, transform: 'translate(5px, 5px)' }}
                className="absolute inset-0 -z-20 rounded-[20px] md:rounded-[24px]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-[20px] md:rounded-[24px] bg-[#fbfbf8]"
              />
              <div
                style={{
                  padding: isMobile ? '9px 12px 10px' : '14px 20px 15px',
                  fontSize: isMobile ? '0.88rem' : 'clamp(1rem, 1.4vw, 1.32rem)',
                  lineHeight: 1.15,
                  letterSpacing: '-0.02em',
                }}
                className={`flex flex-wrap items-baseline justify-center gap-x-[0.26em] font-semibold text-[#0b0b0c] text-center ${
                  isConnectSideBubble ? 'w-[140px]' : 'max-w-[230px] sm:max-w-[280px] md:max-w-[310px]'
                }`}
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

              {isConnectSideBubble ? (
                <>
                  <span
                    aria-hidden="true"
                    style={{
                      right: '-11px',
                      bottom: '18px',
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
                      bottom: '18px',
                      width: '14px',
                      height: '18px',
                      backgroundColor: '#fbfbf8',
                      clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                    }}
                    className="absolute -z-10 pointer-events-none"
                  />
                </>
              ) : (
                <>
                  <span
                    aria-hidden="true"
                    style={{
                      left: tailLeft,
                      top: 'calc(100% - 2px)',
                      width: isMobile ? '18px' : '24px',
                      height: isMobile ? '12px' : '16px',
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
                      width: isMobile ? '18px' : '24px',
                      height: isMobile ? '12px' : '16px',
                      backgroundColor: '#fbfbf8',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      transform: 'translateX(-50%)',
                    }}
                    className="absolute -z-10 pointer-events-none"
                  />
                </>
              )}
            </div>
          </div>
        )}

        {/* Preloaded cutouts crossfaded continuously (forward & reverse) */}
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
            // Mobile-only tweaks (desktop stays 100% unchanged):
            // - Intro uses the pointing-UP cutout
            // - Project cutouts mirror horizontally so he always looks/points TOWARD the text bubble
            const imgSrc = isMobile && item.key === 'intro' ? '/avatars/intro-up.png' : item.src;
            const flipX =
              isMobile && (item.key === 'kavach' || item.key === 'campus' || item.key === 'learnopia')
                ? -1
                : 1;
            const imgScale = 0.96 + w * 0.04;
            return (
              <img
                key={item.key}
                src={imgSrc}
                alt={isDominant ? item.alt : ''}
                aria-hidden={!isDominant}
                loading="eager"
                decoding="async"
                draggable={false}
                style={{
                  opacity: w,
                  transform: prefersReducedMotion
                    ? flipX === -1
                      ? 'scaleX(-1)'
                      : 'none'
                    : `translate3d(0, ${((1 - w) * 8).toFixed(1)}px, 0) scale(${(
                        imgScale * flipX
                      ).toFixed(3)}, ${imgScale.toFixed(3)})`,
                  willChange: prefersReducedMotion ? 'auto' : 'opacity, transform',
                }}
                className={`absolute inset-0 h-full w-full select-none ${
                  item.isCircular && isCircular
                    ? 'object-cover object-top scale-[1.06]'
                    : 'object-contain object-bottom'
                }`}
              />
            );
          })}
        </div>
      </div>
    </>
  );
};
