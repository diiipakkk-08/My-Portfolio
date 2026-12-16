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

interface AvatarConfig {
  key: SectionKey;
  src: string;
  alt: string;
  mode: AvatarMode;
  side: 'left' | 'right';
  isCircular: boolean;
  label: string;
  speech: string;
  accent: string;
  darkBubble: boolean;
}

const AVATAR_CONFIGS: Record<SectionKey, AvatarConfig> = {
  about: {
    key: 'about',
    src: '/avatars/about.png',
    alt: 'Deepak waving hello',
    mode: 'waving',
    side: 'right',
    isCircular: false,
    label: 'INTRO',
    speech: 'Hey! Scroll for the tour',
    accent: '#0047FF',
    darkBubble: false,
  },
  intro: {
    key: 'intro',
    src: '/avatars/intro.png',
    alt: 'Deepak pointing right toward intro statement',
    mode: 'pointing-right',
    side: 'left',
    isCircular: false,
    label: 'FOCUS',
    speech: 'What I build & care about',
    accent: '#0047FF',
    darkBubble: true,
  },
  kavach: {
    key: 'kavach',
    src: '/avatars/kavach.png',
    alt: 'Deepak pointing left toward Kavach 2.0',
    mode: 'pointing-left',
    side: 'right',
    isCircular: false,
    label: '01 · SECURITY',
    speech: 'On-device privacy guardian',
    accent: '#38BDF8',
    darkBubble: false,
  },
  campus: {
    key: 'campus',
    src: '/avatars/campus.png',
    alt: 'Deepak pointing right toward Campus Marketplace',
    mode: 'pointing-right',
    side: 'left',
    isCircular: false,
    label: '02 · COMMERCE',
    speech: 'Built for campus life',
    accent: '#A78BFA',
    darkBubble: false,
  },
  learnopia: {
    key: 'learnopia',
    src: '/avatars/learnopia.png',
    alt: 'Deepak presenting LearnOpia on the left',
    mode: 'pointing-left',
    side: 'right',
    isCircular: false,
    label: '03 · EDTECH',
    speech: 'Distraction-free learning',
    accent: '#0F172A',
    darkBubble: true,
  },
  'all-work': {
    key: 'all-work',
    src: '/avatars/all-work.png',
    alt: 'Deepak portrait badge',
    mode: 'idle',
    side: 'left',
    isCircular: true,
    label: '',
    speech: '',
    accent: '#0047FF',
    darkBubble: false,
  },
  connect: {
    key: 'connect',
    src: '/avatars/connect.png',
    alt: 'Deepak waving enthusiastically in Connect section',
    mode: 'waving',
    side: 'right',
    isCircular: false,
    label: 'AVAILABLE',
    speech: "Got an idea? Let's build it",
    accent: '#22C55E',
    darkBubble: false,
  },
};

const ALL_CONFIGS = Object.values(AVATAR_CONFIGS);

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

export const InteractiveAvatar: React.FC<InteractiveAvatarProps> = ({
  activeSection,
  heroScrollProgress = 0,
}) => {
  const [bubbleState, setBubbleState] = useState({
    label: AVATAR_CONFIGS.about.label,
    speech: AVATAR_CONFIGS.about.speech,
    accent: AVATAR_CONFIGS.about.accent,
    darkBubble: AVATAR_CONFIGS.about.darkBubble,
    visible: true,
  });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState(() => ({
    w: typeof window === 'undefined' ? 1440 : window.innerWidth,
    h: typeof window === 'undefined' ? 900 : window.innerHeight,
  }));

  const isHero = activeSection === 'about';
  const p = clamp(heroScrollProgress, 0, 1);

  const safeSection: SectionKey =
    activeSection in AVATAR_CONFIGS ? (activeSection as SectionKey) : 'about';

  // Switch smoothly from waving -> pointing-right halfway through hero scroll
  const activeKey: SectionKey = useMemo(() => {
    if (isHero && p > 0.5) return 'intro';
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

  // Update speech bubble smoothly for EVERY section (bug fix: heroScrollProgress stays 1 below hero)
  useEffect(() => {
    const next = AVATAR_CONFIGS[safeSection];
    if (!next.speech || isCircular) {
      setBubbleState((prev) => ({ ...prev, visible: false }));
      return;
    }

    setBubbleState((prev) => ({ ...prev, visible: false }));
    const timer = window.setTimeout(() => {
      setBubbleState({
        label: next.label,
        speech: next.speech,
        accent: next.accent,
        darkBubble: next.darkBubble,
        visible: true,
      });
    }, 160);

    return () => window.clearTimeout(timer);
  }, [safeSection, isCircular]);

  // Balanced responsive sizing per section
  const vw = viewport.w;
  const vh = viewport.h;
  const sideMargin = Math.max(20, Math.min(vw * 0.03, 44));

  const heroW = clamp(vw * 0.41, 360, 560);
  const heroH = clamp(vh * 0.64, 340, 560);

  const introW = clamp(vw * 0.28, 300, 420);
  const introH = clamp(vh * 0.49, 310, 450);

  const projW = clamp(vw * 0.25, 270, 380);
  const projH = clamp(vh * 0.44, 280, 410);

  const connectW = clamp(vw * 0.27, 290, 390);
  const connectH = clamp(vh * 0.46, 290, 410);

  const badgeSize = clamp(Math.min(vw, vh) * 0.145, 112, 136);

  let width = projW;
  let height = projH;
  let targetX = sideMargin;
  let targetY = 0; // negative moves UP from viewport bottom

  if (isHero) {
    // Interpolate smoothly with GPU transform along the entire hero scroll
    const startX = vw - heroW - Math.max(sideMargin, vw * 0.035);
    const endX = sideMargin;
    width = heroW + (introW - heroW) * p;
    height = heroH + (introH - heroH) * p;
    // Ease progress slightly for a fluid S-curve glide
    const ease = p * p * (3 - 2 * p);
    targetX = startX + (endX - startX) * ease;
    targetY = 0;
  } else if (safeSection === 'intro') {
    width = introW;
    height = introH;
    targetX = sideMargin;
    targetY = 0;
  } else if (isCircular) {
    width = badgeSize;
    height = badgeSize;
    targetX = Math.max(24, sideMargin);
    targetY = -28;
  } else if (isConnect) {
    width = connectW;
    height = connectH;
    targetX = vw - connectW - Math.max(sideMargin, vw * 0.035);
    // Keep clear of the bottom footer bar & "BACK TO TOP ↑" link
    targetY = -72;
  } else if (config.side === 'right') {
    targetX = vw - width - sideMargin;
    targetY = 0;
  } else {
    targetX = sideMargin;
    targetY = 0;
  }

  const isScrubbingHero = isHero && p > 0 && p < 1;

  // Hide bubble only during the hero handoff window, NOT permanently below hero
  const showBubble =
    bubbleState.visible &&
    Boolean(bubbleState.speech) &&
    !isCircular &&
    (!isHero || p < 0.72);

  const outerStyle: React.CSSProperties = {
    position: 'fixed',
    left: 0,
    bottom: 0,
    width: `${width}px`,
    height: `${height}px`,
    transform: `translate3d(${targetX}px, ${targetY}px, 0)`,
    zIndex: 40,
    borderRadius: isCircular ? '9999px' : '0px',
    transition: isScrubbingHero
      ? 'border-radius 0.4s ease, background-color 0.4s ease, box-shadow 0.4s ease'
      : 'transform 0.68s cubic-bezier(0.22, 1, 0.36, 1), width 0.62s cubic-bezier(0.22, 1, 0.36, 1), height 0.62s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.5s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.45s ease, box-shadow 0.45s ease',
    willChange: 'transform, width, height',
  };

  const parallaxStyle: React.CSSProperties = {
    transform: isCircular
      ? 'none'
      : `translate3d(${parallax.x * 6}px, ${parallax.y * 4}px, 0)`,
    transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
  };

  // Keep bubble centered & slightly inside viewport edges
  const bubbleTailAlign =
    config.side === 'right' ? 'right-1/2 translate-x-1/2' : 'left-1/2 -translate-x-1/2';

  return (
    <div
      style={outerStyle}
      className={`select-none touch-none pointer-events-none ${
        isCircular ? 'border-[3px] border-white bg-[#0047FF] shadow-2xl overflow-hidden' : ''
      }`}
    >
      {/* Editorial status/callout bubble tucked neatly above the head */}
      <div
        className={`absolute bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-300 ease-out ${
          showBubble
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-2 scale-95'
        }`}
      >
        <div
          className={`relative flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.18)] border ${
            bubbleState.darkBubble
              ? 'bg-neutral-950/92 text-white border-white/15'
              : 'bg-white/95 text-neutral-950 border-black/10'
          }`}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: bubbleState.accent }}
          />
          <div className="flex flex-col leading-tight">
            <span
              className={`text-[9px] font-bold tracking-[0.14em] uppercase ${
                bubbleState.darkBubble ? 'text-white/55' : 'text-neutral-500'
              }`}
            >
              {bubbleState.label}
            </span>
            <span className="text-[13px] font-semibold tracking-tight">
              {bubbleState.speech}
            </span>
          </div>
          <span
            className={`absolute -bottom-1.5 ${bubbleTailAlign} h-3 w-3 rotate-45 border-r border-b ${
              bubbleState.darkBubble
                ? 'bg-neutral-950/92 border-white/15'
                : 'bg-white/95 border-black/10'
            }`}
          />
        </div>
      </div>

      {/* Stacked preloaded trimmed cutouts for crisp, ghost-free crossfades */}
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
                  : 'translate3d(0, 10px, 0) scale(0.96)',
                transition:
                  'opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.44s cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity, transform',
              }}
              className={`absolute inset-0 h-full w-full select-none ${
                isCircular
                  ? 'object-cover object-top scale-115'
                  : 'object-contain object-bottom'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
