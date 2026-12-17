import React, { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface WorkProjectItem {
  title: string;
  year: string;
  tag: string;
  description: string;
  href: string;
  image: string;
  imageAlt: string;
  bgClass?: string;
}

interface AllWorkShowcaseProps {
  projects: WorkProjectItem[];
}

/**
 * Space-optimized "All work" gallery:
 * - Mobile (< 768px): Sliding stacked card deck / window — shows 1 crisp project at a time
 *   with smooth horizontal slide, peek indicator, and prev/next buttons (no tall vertical stack,
 *   zero overlap from the corner video-call avatar!).
 * - Desktop (>= 768px): Clean 3-column architectural gallery grid.
 */
export const AllWorkShowcase: React.FC<AllWorkShowcaseProps> = ({ projects }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () => setActiveIndex((i) => (i - 1 + projects.length) % projects.length);
  const next = () => setActiveIndex((i) => (i + 1) % projects.length);

  return (
    <section
      id="all-work"
      aria-labelledby="all-work-heading"
      className="relative w-full bg-[#F5F5F7] text-neutral-950 px-5 md:px-16 py-20 md:py-28 min-h-[100svh] flex items-center"
    >
      <div className="w-full max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between gap-4 border-b border-black/10 pb-5 mb-8 md:mb-12">
          <div>
            <h2
              id="all-work-heading"
              className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight"
            >
              All work
            </h2>
          </div>
          <span className="font-mono text-[11px] sm:text-xs tracking-[0.16em] text-neutral-500 uppercase">
            {projects.length} Featured Projects
          </span>
        </div>

        {/* Mobile Sliding Window Deck (< 768px) */}
        <div className="md:hidden">
          <div className="overflow-hidden rounded-3xl">
            <div
              className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
            >
              {projects.map((project) => (
                <article
                  key={project.title}
                  className="w-full shrink-0 pr-0.5"
                >
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-3xl bg-white border border-black/5 shadow-[0_12px_32px_rgba(0,0,0,0.06)] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF]"
                  >
                    <div className={`aspect-[16/10] w-full overflow-hidden ${project.bgClass ?? 'bg-neutral-100'}`}>
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#0047FF] font-semibold">
                          {project.tag}
                        </span>
                        <span className="font-mono text-xs text-neutral-500">
                          {project.year}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-2xl font-black tracking-tight text-neutral-950">
                          {project.title}
                        </h3>
                        <ArrowUpRight size={20} className="text-neutral-700 shrink-0" aria-hidden="true" />
                      </div>
                      <p className="text-sm text-neutral-600 leading-relaxed">
                        {project.description}
                      </p>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          </div>

          {/* Controls tucked left so right-corner badge stays unobstructed */}
          <div className="mt-5 flex items-center justify-between pr-24">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous project"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-black/10 text-neutral-950 shadow-sm active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF]"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next project"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-black/10 text-neutral-950 shadow-sm active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF]"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <span className="font-mono text-xs font-semibold text-neutral-500">
              0{activeIndex + 1} / 0{projects.length}
            </span>
          </div>
        </div>

        {/* Desktop 3-Column Grid (>= 768px) */}
        <div className="hidden md:grid md:grid-cols-3 gap-7 pb-20">
          {projects.map((project) => (
            <a
              key={project.title}
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-3xl bg-white border border-black/5 shadow-[0_8px_24px_rgba(0,0,0,0.05)] overflow-hidden transition-transform duration-300 hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF]"
            >
              <div className={`aspect-[16/10] overflow-hidden ${project.bgClass ?? 'bg-neutral-100'}`}>
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#0047FF] font-semibold">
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
    </section>
  );
};
