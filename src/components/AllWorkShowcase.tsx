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

// Organic randomized placement — lets the section grow naturally to any number of works
const LAYOUT_SLOTS = [
  'md:col-span-6 md:col-start-1 md:mt-0 aspect-[16/10]',
  'md:col-span-4 md:col-start-8 md:mt-20 aspect-[4/5]',
  'md:col-span-5 md:col-start-3 md:mt-14 aspect-[4/3]',
  'md:col-span-4 md:col-start-9 md:-mt-6 aspect-[16/10]',
  'md:col-span-5 md:col-start-1 md:mt-16 aspect-square',
  'md:col-span-5 md:col-start-7 md:mt-10 aspect-[16/10]',
];

const ImageOverlayTile: React.FC<{
  project: WorkProjectItem;
  idx: number;
}> = ({ project, idx }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const slotClass = LAYOUT_SLOTS[idx % LAYOUT_SLOTS.length];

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
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={() => setHovered(true)}
      onTouchEnd={() => setHovered(false)}
      className={`group relative z-20 block overflow-hidden rounded-2xl bg-[#141416] shadow-[0_14px_34px_rgba(20,20,22,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4FD8] ${slotClass}`}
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

      {/* Subtle scrim so text sits directly on the image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5 text-[#F7F5EE] flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg sm:text-2xl font-bold tracking-tight leading-tight">
            {project.title}
          </h3>
          {project.description && (
            <p className="mt-1 font-body text-xs sm:text-sm text-[#F7F5EE]/80 line-clamp-1">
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
 * Natural-height uneven "All work" gallery:
 * - NO fixed viewport height — expands organically as you add more projects or experience.
 * - Zero white card boxes beneath images — text sits directly over each image.
 * - Randomized asymmetrical placement across the grid.
 */
export const AllWorkShowcase: React.FC<AllWorkShowcaseProps> = ({ projects }) => {
  return (
    <section
      id="all-work"
      aria-labelledby="all-work-heading"
      className="relative w-full bg-[#F7F5EE] text-[#141416] px-5 sm:px-8 md:px-16 py-24 md:py-36"
    >
      <div className="relative z-20 mx-auto w-full max-w-7xl">
        <div className="flex items-end justify-between gap-4 border-b border-[#141416]/12 pb-4 mb-12 md:mb-16">
          <h2
            id="all-work-heading"
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
          >
            All work
          </h2>
          <span className="font-mono text-xs tracking-[0.14em] text-[#141416]/60 uppercase shrink-0">
            {projects.length}
          </span>
        </div>

        {/* Mobile: natural uneven vertical collage */}
        <div className="md:hidden grid grid-cols-2 gap-4">
          {projects.map((project, idx) => (
            <div
              key={project.title}
              className={idx % 3 === 0 ? 'col-span-2' : idx % 2 === 1 ? 'mt-0' : 'mt-8'}
            >
              <ImageOverlayTile project={project} idx={idx} />
            </div>
          ))}
        </div>

        {/* Desktop: natural-height uneven randomized grid */}
        <div className="hidden md:grid md:grid-cols-12 gap-y-12 gap-x-6 pb-20">
          {projects.map((project, idx) => (
            <ImageOverlayTile key={project.title} project={project} idx={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};
