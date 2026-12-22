import React, { useCallback, useEffect, useRef, useState } from 'react';

export type FrameVariant = 'phoneLeft' | 'phoneRight';

export interface DualDeviceShowcaseProps {
  variant: FrameVariant;
  title: string;
  desktopClips: [string, string];
  desktopPosters: [string, string];
  mobileClips: [string, string];
  mobilePosters: [string, string];
  /** Big studio screenshot rendered as the default cover before hover / tap */
  coverSrc?: string;
  coverAlt?: string;
  /**
   * Optional subtle top padding inside the mobile slot (e.g. '4.2%')
   * and matching header background color if the iPhone notch overlaps header text.
   */
  mobileNotchPaddingTop?: string;
  mobileBgColor?: string;
  /** Optional className on the outer aspect-locked container */
  className?: string;
}

interface SlotGeometry {
  left: string;
  top: string;
  width: string;
  height: string;
  borderRadius: string;
}

const FRAME_CONFIG: Record<
  FrameVariant,
  {
    frameSrc: string;
    desktop: SlotGeometry;
    mobile: SlotGeometry;
  }
> = {
  phoneLeft: {
    frameSrc: '/frames/device-frame-left.png',
    desktop: {
      left: '16.875%',
      top: '8.417%',
      width: '77.734%',
      height: '83.417%',
      borderRadius: '1.41% / 2.11%',
    },
    mobile: {
      left: '5.781%',
      top: '19.975%',
      width: '22.969%',
      height: '78.392%',
      borderRadius: '13.95% / 6.57%',
    },
  },
  phoneRight: {
    frameSrc: '/frames/device-frame-right.png',
    desktop: {
      left: '5.391%',
      top: '8.417%',
      width: '77.656%',
      height: '83.417%',
      borderRadius: '1.41% / 2.11%',
    },
    mobile: {
      left: '71.172%',
      top: '19.975%',
      width: '22.969%',
      height: '78.392%',
      borderRadius: '13.95% / 6.57%',
    },
  },
};

interface DeviceSlotProps {
  clips: [string, string];
  posters: [string, string];
  alt: string;
  geometry: SlotGeometry;
  zIndexClass: string;
  isPlaying: boolean;
  shouldPreload: boolean;
  reducedMotion: boolean;
  paddingTop?: string;
  bgColor?: string;
}

const DeviceSlot: React.FC<DeviceSlotProps> = ({
  clips,
  posters,
  alt,
  geometry,
  zIndexClass,
  isPlaying,
  shouldPreload,
  reducedMotion,
  paddingTop,
  bgColor = '#0f172a',
}) => {
  const videoRefs = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([null, null]);
  const [activeIdx, setActiveIdx] = useState<0 | 1>(0);
  const [painted, setPainted] = useState<[boolean, boolean]>([false, false]);
  const [clip2Enabled, setClip2Enabled] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Enable loading clip 2 once playback has started or wrapper is near viewport
  useEffect(() => {
    if (isPlaying && !clip2Enabled) {
      setClip2Enabled(true);
    }
  }, [isPlaying, clip2Enabled]);

  // Play or pause videos cleanly without hard-resetting currentTime on leave
  useEffect(() => {
    if (reducedMotion) return;
    const activeVideo = videoRefs.current[activeIdx];
    const inactiveIdx: 0 | 1 = activeIdx === 0 ? 1 : 0;
    const inactiveVideo = videoRefs.current[inactiveIdx];

    if (isPlaying) {
      inactiveVideo?.pause();
      if (activeVideo) {
        if (activeVideo.readyState >= 2) {
          setPainted((prev) => (prev[activeIdx] ? prev : activeIdx === 0 ? [true, prev[1]] : [prev[0], true]));
        }
        activeVideo.play().catch(() => {});
      }
    } else {
      videoRefs.current[0]?.pause();
      videoRefs.current[1]?.pause();
    }
  }, [isPlaying, activeIdx, reducedMotion]);

  const handlePlaying = useCallback((idx: 0 | 1) => {
    setPainted((prev) => {
      if (prev[idx]) return prev;
      return idx === 0 ? [true, prev[1]] : [prev[0], true];
    });
  }, []);

  const handleEnded = useCallback(
    (idx: 0 | 1) => {
      if (!isPlayingRef.current || reducedMotion) return;
      const nextIdx: 0 | 1 = idx === 0 ? 1 : 0;
      const nextVideo = videoRefs.current[nextIdx];
      if (!nextVideo) return;

      try {
        nextVideo.currentTime = 0;
      } catch {
        // Ignore if metadata not yet seekable
      }

      const activateNext = () => {
        if (!isPlayingRef.current) return;
        setPainted((prev) => (prev[nextIdx] ? prev : nextIdx === 0 ? [true, prev[1]] : [prev[0], true]));
        setActiveIdx(nextIdx);
      };

      const onNextPlaying = () => {
        nextVideo.removeEventListener('playing', onNextPlaying);
        activateNext();
      };

      nextVideo.addEventListener('playing', onNextPlaying, { once: true });
      nextVideo.play().catch(() => {
        nextVideo.removeEventListener('playing', onNextPlaying);
      });
    },
    [reducedMotion]
  );

  return (
    <div
      className={`absolute overflow-hidden ${zIndexClass}`}
      style={{
        left: geometry.left,
        top: geometry.top,
        width: geometry.width,
        height: geometry.height,
        borderRadius: geometry.borderRadius,
        backgroundColor: bgColor,
      }}
    >
      <div
        className="absolute inset-x-0 bottom-0 overflow-hidden"
        style={{ top: paddingTop ?? '0%' }}
      >
        {/* Crisp idle / fallback poster */}
        <img
          src={posters[0]}
          alt={alt}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-top select-none pointer-events-none"
        />

        {!reducedMotion &&
          ([0, 1] as const).map((idx) => {
            const isClipReadyToMount = idx === 0 || clip2Enabled;
            const isVisible = painted[idx];
            const zOrder = activeIdx === idx ? 'z-20' : 'z-10';

            return (
              <video
                key={clips[idx]}
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                src={isClipReadyToMount ? clips[idx] : undefined}
                poster={posters[idx]}
                muted
                playsInline
                preload={
                  idx === 0
                    ? isPlaying
                      ? 'auto'
                      : shouldPreload
                        ? 'metadata'
                        : 'none'
                    : clip2Enabled
                      ? 'auto'
                      : 'none'
                }
                onPlaying={() => handlePlaying(idx)}
                onEnded={() => handleEnded(idx)}
                aria-hidden="true"
                className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-150 pointer-events-none ${zOrder} ${
                  isVisible ? 'opacity-100' : 'opacity-0'
                }`}
              />
            );
          })}
      </div>
    </div>
  );
};

export const DualDeviceShowcase: React.FC<DualDeviceShowcaseProps> = ({
  variant,
  title,
  desktopClips,
  desktopPosters,
  mobileClips,
  mobilePosters,
  coverSrc,
  coverAlt,
  mobileNotchPaddingTop,
  mobileBgColor,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const config = FRAME_CONFIG[variant];

  const [isTouchEnv, setIsTouchEnv] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [shouldPreload, setShouldPreload] = useState(false);

  useEffect(() => {
    const hoverMq = window.matchMedia('(hover: none), (pointer: coarse)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEnv = () => {
      setIsTouchEnv(hoverMq.matches || window.innerWidth < 768);
      setPrefersReducedMotion(motionMq.matches);
    };
    syncEnv();

    hoverMq.addEventListener('change', syncEnv);
    motionMq.addEventListener('change', syncEnv);
    window.addEventListener('resize', syncEnv, { passive: true });
    return () => {
      hoverMq.removeEventListener('change', syncEnv);
      motionMq.removeEventListener('change', syncEnv);
      window.removeEventListener('resize', syncEnv);
    };
  }, []);

  // Preload metadata when approaching viewport and reset pinned playback when scrolled away
  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion) return;

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldPreload(true);
        }
      },
      { rootMargin: '240px 0px' }
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          const visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
          setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.55);
          if (!visible) {
            setIsPinned(false);
          }
        }
      },
      { threshold: [0, 0.25, 0.55, 0.85] }
    );

    preloadObserver.observe(el);
    playObserver.observe(el);
    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, [prefersReducedMotion]);

  const isPlaying =
    !prefersReducedMotion &&
    (coverSrc ? (isTouchEnv ? isPinned : isHovered || isPinned) : isTouchEnv ? isInView : isHovered);

  const showCover = Boolean(coverSrc) && !isPlaying;

  const togglePinned = () => {
    if (prefersReducedMotion) return;
    setShouldPreload(true);
    setIsPinned((prev) => !prev);
  };

  return (
    <div
      ref={containerRef}
      role={coverSrc ? 'button' : undefined}
      tabIndex={coverSrc ? 0 : undefined}
      aria-label={
        coverSrc
          ? isPlaying
            ? `Showing live frames for ${title}. Activate to return to cover.`
            : `Preview live frames for ${title}.`
          : undefined
      }
      aria-pressed={coverSrc ? isPlaying : undefined}
      data-showcase-playing={isPlaying ? 'true' : 'false'}
      onMouseEnter={() => {
        setShouldPreload(true);
        setIsHovered(true);
      }}
      onMouseLeave={() => setIsHovered(false)}
      onClick={coverSrc ? togglePinned : undefined}
      onKeyDown={
        coverSrc
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                togglePinned();
              }
            }
          : undefined
      }
      className={`relative w-full select-none ${coverSrc ? 'cursor-pointer' : ''} ${className}`}
      style={{ aspectRatio: '1280 / 796' }}
    >
      {/* Layer 1 (z-10): Desktop video slot */}
      <DeviceSlot
        clips={desktopClips}
        posters={desktopPosters}
        alt={`${title} desktop showcase`}
        geometry={config.desktop}
        zIndexClass="z-10"
        isPlaying={isPlaying}
        shouldPreload={shouldPreload}
        reducedMotion={prefersReducedMotion}
      />

      {/* Layer 2 (z-20): Mobile video slot (above desktop so desktop never bleeds into phone) */}
      <DeviceSlot
        clips={mobileClips}
        posters={mobilePosters}
        alt={`${title} mobile showcase`}
        geometry={config.mobile}
        zIndexClass="z-20"
        isPlaying={isPlaying}
        shouldPreload={shouldPreload}
        reducedMotion={prefersReducedMotion}
        paddingTop={mobileNotchPaddingTop}
        bgColor={mobileBgColor}
      />

      {/* Layer 3 (z-30): Transparent dual-device frame PNG overlay */}
      <img
        src={config.frameSrc}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="absolute inset-0 z-30 w-full h-full object-contain pointer-events-none select-none"
      />

      {/* Layer 4 (z-40): Studio cover screenshot shown by default until hover or tap */}
      {coverSrc && (
        <div
          className={`absolute inset-0 z-40 rounded-2xl overflow-hidden shadow-2xl border border-black/15 transition-opacity duration-300 ${
            showCover ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={coverSrc}
            alt={coverAlt ?? `${title} cover preview`}
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
          <span className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#141416]/85 px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-tight text-[#F7F5EE] backdrop-blur-md shadow-lg">
            <span className="h-2 w-2 rounded-full bg-[#FFE600]" aria-hidden="true" />
            {isTouchEnv ? 'Tap for live frames' : 'Hover or click for live frames'}
          </span>
        </div>
      )}

      {/* Subtle return-to-cover chip while pinned live playback is active */}
      {coverSrc && isPlaying && isPinned && (
        <span className="pointer-events-none absolute bottom-3 left-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#141416]/85 px-3 py-1 text-[11px] font-semibold text-[#F7F5EE] backdrop-blur-md shadow-lg">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          {isTouchEnv ? 'Tap for cover' : 'Live · Click for cover'}
        </span>
      )}
    </div>
  );
};
