import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { BlueprintGridBg } from './BlueprintGridBg';

export interface WorkProjectItem {
  title: string;
  year: string;
  tag: string; // e.g. 'PROJECT', 'EXPERIENCE', 'LEADERSHIP'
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

const WorkCardMedia: React.FC<{
  project: WorkProjectItem;
  aspectClass: string;
  hovered: boolean;
}> = ({ project, aspectClass, hovered }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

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
    <div
      className={`relative ${aspectClass} overflow-hidden ${project.bgClass ?? 'bg-neutral-100'}`}
    >
      <img
        src={project.image}
        alt={project.imageAlt}
        className={`w-full h-full object-cover transition-all duration-500 ${
          hovered && project.previewVideoSrc ? 'opacity-0 scale-105' : 'opacity-100 group-hover:scale-105'
        }`}
      />
      {project.previewVideoSrc && (
        <>
          <video
            ref={videoRef}
            src={project.previewVideoSrc}
            muted
            loop
            playsInline
            preload="none"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {!hovered && (
            <span
              aria-hidden="true"
              className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm"
            >
              <Play size={10} fill="currentColor" />
              Preview
            </span>
          )}
        </>
      )}
    </div>
  );
};

/**
 * Pinned scroll-driven "All Work" showcase with consistent BlueprintGridBg:
 * - First locks the clean light grid canvas into view so it doesn't fly past after LearnOpia.
 * - As you keep scrolling, cards slide smoothly IN from RIGHT → LEFT one by one into position.
 * - Hovering any card with `previewVideoSrc` auto-plays a muted looping video preview.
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

  // Generous scroll height so cards arrive smoothly one-by-one without rushing
  const sectionHeightVh = Math.max(240, 150 + projects.length * 48);

  const getCardStyle = (idx: number): React.CSSProperties => {
    if (prefersReducedMotion) return { opacity: 1, transform: 'none' };
    const total = Math.max(projects.length, 1);
    // Reserve the first 12% so the clean grid canvas settles before Card 1 enters
    const start = 0.12 + (idx / total) * 0.64;
    const end = Math.min(0.95, start + 0.24);
    const t = easeOutCubic((progress - start) / (end - start));
    const offsetX = (1 - t) * 140; // slides in from right -> left
    return {
      opacity: t,
      transform: `translate3d(${offsetX.toFixed(1)}px, 0, 0)`,
      willChange: 'transform, opacity',
    };
  };

  return (
    <section
      id="all-work"
      ref={sectionRef}
      aria-labelledby="all-work-heading"
      style={{ minHeight: `${sectionHeightVh}svh` }}
      className="relative w-full bg-[#F5F5F7] text-neutral-950"
    >
      {/* Pinned light textured canvas */}
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-center px-5 md:px-16 overflow-hidden">
        <BlueprintGridBg variant="light" />

        <div className="relative z-10 w-full max-w-7xl mx-auto">
          {/* Header + subtle progress bar */}
          <div className="flex items-end justify-between gap-4 border-b border-black/10 pb-4 mb-6 md:mb-10">
            <div>
              <h2
                id="all-work-heading"
                className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight"
              >
                All work
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-neutral-500 font-medium">
                Projects &amp; experience — keep scrolling to reveal
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono text-[11px] sm:text-xs tracking-[0.14em] text-neutral-500 uppercase">
                {projects.length} items
              </span>
              <div className="mt-2 h-1 w-24 md:w-32 rounded-full bg-black/10 overflow-hidden ml-auto">
                <div
                  className="h-full bg-[#0047FF] transition-all duration-150 ease-out"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Mobile: Stacked horizontal slide-in cards */}
          <div className="md:hidden space-y-4">
            {projects.map((project, idx) => (
              <a
                key={project.title}
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                style={getCardStyle(idx)}
                onTouchStart={() => setHoveredIdx(idx)}
                onTouchEnd={() => setHoveredIdx(null)}
                className="group flex items-center gap-3.5 rounded-2xl bg-white border border-black/8 shadow-[0_8px_22px_rgba(0,0,0,0.06)] p-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF]"
              >
                <div className="w-[40%] shrink-0 rounded-xl overflow-hidden">
                  <WorkCardMedia
                    project={project}
                    aspectClass="aspect-[16/10]"
                    hovered={hoveredIdx === idx}
                  />
                </div>
                <div className="min-w-0 flex-1 pr-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#0047FF] font-bold">
                      {project.tag}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-500">{project.year}</span>
                  </div>
                  <h3 className="text-base font-black tracking-tight text-neutral-950 truncate mt-0.5">
                    {project.title}
                  </h3>
                  <p className="text-[11px] text-neutral-600 line-clamp-2 leading-snug mt-0.5">
                    {project.description}
                  </p>
                </div>
              </a>
            ))}
          </div>

          {/* Desktop: Crisp 3-column grid where cards slide in right -> left one by one */}
          <div className="hidden md:grid md:grid-cols-3 gap-7 pb-12">
            {projects.map((project, idx) => (
              <a
                key={project.title}
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                style={getCardStyle(idx)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="group block rounded-3xl bg-white border border-black/8 shadow-[0_10px_28px_rgba(0,0,0,0.06)] overflow-hidden transition-shadow duration-300 hover:shadow-[0_18px_42px_rgba(0,0,0,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF]"
              >
                <WorkCardMedia
                  project={project}
                  aspectClass="aspect-[16/10]"
                  hovered={hoveredIdx === idx}
                />
                <div className="p-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#0047FF] font-bold">
                      {project.tag}
                    </span>
                    <span className="font-mono text-xs text-neutral-500">{project.year}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-2xl font-black tracking-tight">{project.title}</h3>
                    <ArrowUpRight
                      size={18}
                      className="text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed">{project.description}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
