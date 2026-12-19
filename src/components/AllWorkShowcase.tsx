import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface WorkProjectItem {
  title: string;
  year: string;
  tag?: string;
  description: string;
  href: string;
  image: string;
  imageAlt: string;
  /** Optional muted looping preview clip (.mp4/.webm) played on hover (desktop) / tap (mobile) */
  previewVideoSrc?: string;
  bgClass?: string;
}

interface AllWorkShowcaseProps {
  projects: WorkProjectItem[];
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

function easeOutCubic(t: number) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

// Deliberately uneven editorial sizing & vertical offsets (not a rigid symmetric card grid)
const UNEVEN_CLASSES = [
  'md:col-span-5 md:mt-0 aspect-[4/3]',
  'md:col-span-4 md:mt-16 aspect-[3/4]',
  'md:col-span-3 md:mt-6 aspect-[4/5]',
  'md:col-span-4 md:mt-2 aspect-[16/10]',
  'md:col-span-5 md:mt-10 aspect-[4/3]',
  'md:col-span-3 md:mt-4 aspect-square',
];

const ImageOverlayCard: React.FC<{
  project: WorkProjectItem;
  idx: number;
  style: React.CSSProperties;
  hovered: boolean;
  onHover: (active: boolean) => void;
}> = ({ project, idx, style, hovered, onHover }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shapeClass = UNEVEN_CLASSES[idx % UNEVEN_CLASSES.length];

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !project.previewVideoSrc) return;
    if (hovered) {
      v.play().catch(() => {});
    } else {
      v.pause();
      v.currentTime = 0;
    }
  }, [hovered, project.previewVideoSrc]);

  return (
    <a
      href={project.href}
      target="_blank"
      rel="noopener noreferrer"
      style={style}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onTouchStart={() => onHover(true)}
      onTouchEnd={() => onHover(false)}
      className={`group relative block overflow-hidden rounded-2xl bg-[#141416] shadow-[0_14px_34px_rgba(20,20,22,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4FD8] ${shapeClass}`}
    >
      <img
        src={project.image}
        alt={project.imageAlt}
        className={`h-full w-full object-cover transition-all duration-500 ${
          hovered && project.previewVideoSrc ? 'opacity-0 scale-105' : 'opacity-100 group-hover:scale-105'
        }`}
      />
      {project.previewVideoSrc && (
        <video
          ref={videoRef}
          src={project.previewVideoSrc}
          muted
          loop
          playsInline
          preload="none"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle bottom scrim so text sits cleanly right on the image — ZERO white box below */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-[#F7F5EE] flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg sm:text-xl md:text-2xl font-black tracking-tight leading-tight">
            {project.title}
          </h3>
          {project.description && (
            <p className="mt-1 text-xs sm:text-[13px] text-[#F7F5EE]/80 line-clamp-1">
              {project.description}
            </p>
          )}
        </div>
        <ArrowUpRight
          size={18}
          className="shrink-0 text-[#F7F5EE]/90 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>
    </a>
  );
};

/**
 * Uneven image-only "All work" showcase:
 * - Only "All work" heading on the left + count on the right (no clutter subtitle).
 * - Zero white boxes beneath images — text overlays directly on each image.
 * - Pinned scroll-driven right-to-left reveal.
 * - Supports hover-to-play muted preview videos via `previewVideoSrc`.
 */
export const AllWorkShowcase: React.FC<AllWorkShowcaseProps> = ({ projects }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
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
      setProgress(1);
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

  const sectionHeightVh = Math.max(240, 150 + projects.length * 48);

  const getCardStyle = (idx: number): React.CSSProperties => {
    if (prefersReducedMotion) return { opacity: 1, transform: 'none' };
    const total = Math.max(projects.length, 1);
    const start = 0.1 + (idx / total) * 0.62;
    const end = Math.min(0.95, start + 0.25);
    const t = easeOutCubic((progress - start) / (end - start));
    return {
      opacity: t,
      transform: `translate3d(${((1 - t) * 140).toFixed(1)}px, 0, 0)`,
      willChange: 'transform, opacity',
    };
  };

  return (
    <section
      id="all-work"
      ref={sectionRef}
      aria-labelledby="all-work-heading"
      style={{ minHeight: `${sectionHeightVh}svh` }}
      className="relative w-full bg-[#F7F5EE] text-[#141416]"
    >
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-center px-5 md:px-16 overflow-hidden">
        <div className="relative z-20 w-full max-w-7xl mx-auto">
          {/* Minimal header: only "All work" + right-aligned count */}
          <div className="flex items-end justify-between gap-4 border-b border-[#141416]/12 pb-4 mb-6 md:mb-10">
            <h2
              id="all-work-heading"
              className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight"
            >
              All work
            </h2>
            <span className="font-mono text-xs tracking-[0.14em] text-[#141416]/60 uppercase shrink-0">
              {projects.length}
            </span>
          </div>

          {/* Mobile: uneven staggered image tiles */}
          <div className="md:hidden grid grid-cols-2 gap-3 pb-16">
            {projects.map((project, idx) => (
              <div
                key={project.title}
                className={idx === 0 ? 'col-span-2' : idx % 2 === 1 ? 'mt-0' : 'mt-5'}
              >
                <ImageOverlayCard
                  project={project}
                  idx={idx}
                  style={getCardStyle(idx)}
                  hovered={hoveredIdx === idx}
                  onHover={(active) => setHoveredIdx(active ? idx : null)}
                />
              </div>
            ))}
          </div>

          {/* Desktop: uneven editorial collage with zero white boxes below images */}
          <div className="hidden md:grid md:grid-cols-12 md:items-start gap-6 pb-24">
            {projects.map((project, idx) => (
              <ImageOverlayCard
                key={project.title}
                project={project}
                idx={idx}
                style={getCardStyle(idx)}
                hovered={hoveredIdx === idx}
                onHover={(active) => setHoveredIdx(active ? idx : null)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
