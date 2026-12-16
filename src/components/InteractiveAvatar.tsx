import React, { useEffect, useMemo, useState } from 'react';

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
  isRightSide: boolean;
  isCircular: boolean;
  speech: string;
}

const AVATAR_CONFIGS: Record<SectionKey, AvatarConfig> = {
  about: {
    key: 'about',
    src: '/avatars/about.png',
    alt: 'Deepak waving hello',
    isRightSide: true,
    isCircular: false,
    speech: 'Oh hi! Want the tour? 👋',
  },
  intro: {
    key: 'intro',
    src: '/avatars/intro.png',
    alt: 'Deepak pointing right toward intro statement',
    isRightSide: false,
    isCircular: false,
    speech: "Here's what I focus on ⚡",
  },
  kavach: {
    key: 'kavach',
    src: '/avatars/kavach.png',
    alt: 'Deepak pointing left toward Kavach 2.0',
    isRightSide: true,
    isCircular: false,
    speech: 'Kavach 2.0: On-device privacy guardian 🛡️',
  },
  campus: {
    key: 'campus',
    src: '/avatars/campus.png',
    alt: 'Deepak pointing right toward Campus Marketplace',
    isRightSide: false,
    isCircular: false,
    speech: 'Campus Marketplace: Student commerce 🛒',
  },
  learnopia: {
    key: 'learnopia',
    src: '/avatars/learnopia.png',
    alt: 'Deepak presenting LearnOpia on the left',
    isRightSide: true,
    isCircular: false,
    speech: 'LearnOpia: Distraction-free LMS 📱',
  },
  'all-work': {
    key: 'all-work',
    src: '/avatars/all-work.png',
    alt: 'Deepak portrait badge',
    isRightSide: false,
    isCircular: true,
    speech: '',
  },
  connect: {
    key: 'connect',
    src: '/avatars/connect.png',
    alt: 'Deepak waving enthusiastically in Connect section',
    isRightSide: true,
    isCircular: false,
    speech: "Got a project? Let's talk! 🚀",
  },
};

const ALL_CONFIGS = Object.values(AVATAR_CONFIGS);

export const InteractiveAvatar: React.FC<InteractiveAvatarProps> = ({
  activeSection,
  heroScrollProgress = 0,
}) => {
  const [speechText, setSpeechText] = useState(AVATAR_CONFIGS.about.speech);
  const [speechVisible, setSpeechVisible] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState(() => ({
    w: typeof window === 'undefined' ? 1440 : window.innerWidth,
    h: typeof window === 'undefined' ? 900 : window.innerHeight,
  }));

  const isHero = activeSection === 'about';
  const clampedProgress = Math.min(Math.max(heroScrollProgress, 0), 1);

  // Switch seamlessly from waving -> pointing-right halfway through the hero scroll
  const activeKey: SectionKey = useMemo(() => {
    if (isHero && clampedProgress > 0.45) return 'intro';
    return (activeSection in AVATAR_CONFIGS ? activeSection : 'about') as SectionKey;
  }, [activeSection, clampedProgress, isHero]);

  const config = AVATAR_CONFIGS[activeKey];
  const isCircular = activeSection === 'all-work';
  const isConnect = activeSection === 'connect';
  const isRightSide = isHero ? clampedProgress < 0.5 : config.isRightSide;

  // Track viewport size for responsive hero interpolation
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Subtle GPU-accelerated mouse parallax
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Crossfade speech bubble smoothly on section changes
  useEffect(() => {
    const nextSpeech =
      activeSection in AVATAR_CONFIGS
        ? AVATAR_CONFIGS[activeSection as SectionKey].speech
        : AVATAR_CONFIGS.about.speech;

    if (!nextSpeech || isCircular) {
      setSpeechVisible(false);
      return;
    }

    setSpeechVisible(false);
    const timer = window.setTimeout(() => {
      setSpeechText(nextSpeech);
      setSpeechVisible(true);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [activeSection, isCircular]);

  // Size interpolation
  let width = 420;
  let height = 380;

  if (isHero) {
    const startW = Math.min(Math.round(viewport.w * 0.54), 820);
    const startH = Math.min(Math.round(viewport.h * 0.78), 750);
    width = startW + (420 - startW) * clampedProgress;
    height = startH + (380 - startH) * clampedProgress;
  } else if (isConnect) {
    width = 440;
    height = 420;
  } else if (isCircular) {
    width = 140;
    height = 140;
  }

  // Horizontal positioning
  let left: string = 'auto';
  let right: string = 'auto';

  if (isHero) {
    const startRight = viewport.w * 0.04;
    if (clampedProgress < 0.5) {
      right = `${startRight + viewport.w * 0.35 * (clampedProgress * 2)}px`;
    } else {
      left = `${24 + viewport.w * 0.35 * ((1 - clampedProgress) * 2)}px`;
    }
  } else if (isRightSide) {
    right = isConnect ? '4vw' : '24px';
  } else {
    left = isCircular ? '36px' : '24px';
  }

  const isScrubbingHero = isHero && clampedProgress > 0 && clampedProgress < 1;

  const containerStyle: React.CSSProperties = {
    position: 'fixed',
    bottom: isCircular ? '32px' : '0px',
    left,
    right,
    width: `${width}px`,
    height: `${height}px`,
    zIndex: 40,
    borderRadius: isCircular ? '9999px' : '0px',
    transition: isScrubbingHero
      ? 'border-radius 0.5s ease, background-color 0.5s ease, box-shadow 0.5s ease'
      : 'left 0.85s cubic-bezier(0.16, 1, 0.3, 1), right 0.85s cubic-bezier(0.16, 1, 0.3, 1), width 0.85s cubic-bezier(0.16, 1, 0.3, 1), height 0.85s cubic-bezier(0.16, 1, 0.3, 1), bottom 0.65s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.55s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.55s ease, box-shadow 0.55s ease',
    willChange: 'left, right, width, height, transform',
  };

  const parallaxStyle: React.CSSProperties = {
    transform: isCircular
      ? 'none'
      : `translate3d(${parallax.x * 8}px, ${parallax.y * 5}px, 0) rotate(${parallax.x * 1.2}deg)`,
    transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
  };

  const showBubble = speechVisible && Boolean(speechText) && !isCircular && clampedProgress < 0.85;

  return (
    <div
      style={containerStyle}
      className={`select-none touch-none pointer-events-none flex flex-col justify-end items-center ${
        isCircular ? 'border-4 border-white bg-[#0047FF] shadow-2xl overflow-hidden' : ''
      }`}
    >
      {/* Speech Bubble */}
      <div
        className={`absolute bottom-[calc(100%+14px)] left-1/2 -translate-x-1/2 pointer-events-auto z-50 whitespace-nowrap rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-xl transition-all duration-300 ease-out ${
          showBubble
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-2 scale-95 pointer-events-none'
        }`}
      >
        {speechText}
        <span className="absolute left-1/2 top-full -translate-x-1/2 -mt-1.5 h-3 w-3 rotate-45 bg-white" />
      </div>

      {/* Stacked preloaded cutouts for zero-flicker smooth crossfades */}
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
                  : 'translate3d(0, 14px, 0) scale(0.95)',
                filter: isActive ? 'blur(0px)' : 'blur(4px)',
                transition:
                  'opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), filter 0.45s ease',
                willChange: 'opacity, transform, filter',
              }}
              className={`absolute inset-0 h-full w-full select-none ${
                isCircular ? 'object-cover object-top scale-110' : 'object-contain object-bottom'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
