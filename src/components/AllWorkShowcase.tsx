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

// Generous, structured showcase sizing (featured top project spans full width)
const LAYOUT_SLOTS = [
  'md:col-span-12 aspect-[16/9]',
  'md:col-span-6 aspect-[16/10]',
  'md:col-span-6 aspect-[16/10]',
  'md:col-span-12 aspect-[16/9]',
  'md:col-span-6 aspect-[16/10]',
  'md:col-span-6 aspect-[16/10]',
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

      {/* Deeper bottom scrim so white titles read crisply over light product screens */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6 lg:p-7 text-[#F7F5EE] flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h3
            className={`font-display font-bold tracking-tight leading-tight ${
              idx === 0 ? 'text-xl sm:text-3xl lg:text-4xl' : 'text-lg sm:text-2xl md:text-xl lg:text-2xl'
            }`}
          >
            {project.title}
          </h3>
          {project.description && (
            <p className="mt-1.5 font-body text-xs sm:text-sm lg:text-base text-[#F7F5EE]/90 line-clamp-2">
              {project.description}
            </p>
          )}
        </div>
        <ArrowUpRight
          size={20}
          className="shrink-0 text-[#F7F5EE]/90 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>
    </a>
  );
};

/**
 * Natural-height "All work" gallery:
 * - NO fixed viewport height — expands organically as you add more projects or experience.
 * - Zero white card boxes beneath images — text sits directly over each image.
 * - Featured top project takes full width; remaining tiles use large balanced widescreen cards.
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

        {/* Mobile: full-width showcase cards */}
        <div className="md:hidden grid grid-cols-1 gap-6">
          {projects.map((project, idx) => (
            <div
              key={project.title}
              className={idx === 0 ? 'aspect-[16/9]' : 'aspect-[16/10]'}
            >
              <ImageOverlayTile project={project} idx={idx} />
            </div>
          ))}
        </div>

        {/* Desktop: large structured grid with featured project on top */}
        <div className="hidden md:grid md:grid-cols-12 gap-8 pb-20">
          {projects.map((project, idx) => (
            <ImageOverlayTile key={project.title} project={project} idx={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};
