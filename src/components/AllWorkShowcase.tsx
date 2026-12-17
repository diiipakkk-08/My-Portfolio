import React from 'react';
import { ArrowUpRight } from 'lucide-react';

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
 * Editorial bento gallery matching sebg.ch:
 * - Mobile (< 768px): 1 large full-width featured card on top + 2 compact side-by-side cards below.
 *   Fits effortlessly on screen with zero bloat and leaves room below for the circular avatar badge.
 * - Desktop (>= 768px): Crisp 3-column gallery grid.
 */
export const AllWorkShowcase: React.FC<AllWorkShowcaseProps> = ({ projects }) => {
  const [featured, ...rest] = projects;

  return (
    <section
      id="all-work"
      aria-labelledby="all-work-heading"
      className="relative w-full bg-[#F5F5F7] text-neutral-950 px-5 md:px-16 pt-16 pb-32 md:py-28 min-h-[100svh] flex items-center"
    >
      <div className="w-full max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between gap-4 border-b border-black/10 pb-4 mb-6 md:mb-12">
          <h2
            id="all-work-heading"
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight"
          >
            All work
          </h2>
          <span className="font-mono text-[11px] sm:text-xs tracking-[0.14em] text-neutral-500 uppercase text-right leading-tight">
            {projects.length}
            <br className="md:hidden" /> projects
          </span>
        </div>

        {/* Mobile Editorial Bento Grid: 1 full-width featured + 2 side-by-side */}
        <div className="md:hidden space-y-5">
          {featured && (
            <a
              href={featured.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF] rounded-2xl"
            >
              <div
                className={`rounded-2xl overflow-hidden aspect-[16/10] shadow-md border border-black/5 ${
                  featured.bgClass ?? 'bg-neutral-100'
                }`}
              >
                <img
                  src={featured.image}
                  alt={featured.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <h3 className="text-xl font-black tracking-tight text-neutral-950">
                  {featured.title}
                </h3>
                <span className="font-mono text-xs text-neutral-500">{featured.year}</span>
              </div>
            </a>
          )}

          {rest.length > 0 && (
            <div className="grid grid-cols-2 gap-3.5">
              {rest.map((project) => (
                <a
                  key={project.title}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0047FF] rounded-xl"
                >
                  <div
                    className={`rounded-xl overflow-hidden aspect-[4/3] shadow-sm border border-black/5 ${
                      project.bgClass ?? 'bg-neutral-100'
                    }`}
                  >
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-1">
                    <h3 className="text-sm font-black tracking-tight text-neutral-950 truncate">
                      {project.title}
                    </h3>
                    <span className="font-mono text-[10px] text-neutral-500 shrink-0">
                      {project.year}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Desktop 3-Column Grid */}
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
