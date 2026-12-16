import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

export interface TourBubbleItem {
  eyebrow: string;
  text: string;
  highlight?: string;
}

export interface ProjectShowcaseSectionProps {
  id: string;
  bgClass: string;
  textClass?: string;
  eyebrow: string;
  eyebrowClass: string;
  title: string;
  href: string;
  buttonClass: string;
  mockupSrc: string;
  mockupAlt: string;
  mockupFrameClass: string;
  side: 'left' | 'right'; // side where the avatar & speech bubbles dock
  accentColor: string;
  bubbles: TourBubbleItem[];
}

const DITHER_BG =
  'conic-gradient(#0b0b0c 25%, transparent 0 50%, #0b0b0c 0 75%, transparent 0) 0 0 / 4px 4px';

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

/**
 * Pinned scrollytelling project section modeled on sebg.ch:
 * - Tall scroll track (230vh) prevents fast scroll-past so each project breathes
 * - Sticky full-viewport stage holds the project mockup steady while
 *   warm-paper dithered speech bubbles appear sequentially above the avatar
 *   with scroll-driven word-by-word reveal.
 */
export const ProjectShowcaseSection: React.FC<ProjectShowcaseSectionProps> = ({
  id,
  bgClass,
  textClass = 'text-white',
  eyebrow,
  eyebrowClass,
  title,
  href,
  buttonClass,
  mockupSrc,
  mockupAlt,
  mockupFrameClass,
  side,
  accentColor,
  bubbles,
}) => {
  const trackRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(1);
        return;
      }
      setProgress(clamp(-rect.top / scrollable, 0, 1));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const bubblesColumn = (
    <div
      className={`md:col-span-4 flex flex-col justify-start md:justify-center gap-5 pb-44 md:pb-52 z-20 ${
        side === 'left' ? 'pr-2 md:pr-6 order-2 md:order-1' : 'pl-2 md:pl-6'
      }`}
    >
      {bubbles.map((bubble, idx) => {
        // Bubble 0 reveals across progress [0.02..0.46], Bubble 1 across [0.42..0.88]
        const start = idx === 0 ? 0.02 : 0.42;
        const end = idx === 0 ? 0.46 : 0.88;
        const localP = clamp((progress - start) / (end - start), 0, 1);
        const visible = idx === 0 ? true : progress >= 0.32;
        const tilt = side === 'left' ? (idx % 2 === 0 ? -1.4 : 1.1) : idx % 2 === 0 ? 1.4 : -1.1;
        const words = bubble.text.split(' ');
        const highlightLower = bubble.highlight?.toLowerCase() ?? '';

        return (
          <div
            key={`${id}-bubble-${idx}`}
            style={{
              transformOrigin: side === 'left' ? '25% 100%' : '75% 100%',
              transform: visible
                ? `translate3d(0, 0, 0) rotate(${tilt}deg) scale(1)`
                : `translate3d(0, 22px, 0) rotate(${tilt * 2.2}deg) scale(0.9)`,
              opacity: visible ? 1 : 0,
              transition:
                'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.35s ease',
            }}
            className="relative isolate max-w-sm"
          >
            {/* sebg.ch 4x4 dithered offset shadow */}
            <div
              aria-hidden="true"
              style={{ background: DITHER_BG, transform: 'translate(6px, 6px)' }}
              className="absolute inset-0 -z-20 rounded-[24px]"
            />

            {/* Warm paper card fill */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-[24px] bg-[#fbfbf8]"
            />

            {/* Bubble content with scroll-driven word-by-word reveal */}
            <div className="px-5 py-4 sm:px-6 sm:py-5 text-left">
              <span
                style={{ color: accentColor }}
                className="block text-[10px] font-bold tracking-[0.14em] uppercase mb-1.5"
              >
                {bubble.eyebrow}
              </span>
              <p
                style={{
                  fontSize: 'clamp(1rem, 1.35vw, 1.28rem)',
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                }}
                className="font-semibold text-[#0b0b0c] flex flex-wrap gap-x-[0.26em] gap-y-[0.06em]"
              >
                {words.map((word, wIdx) => {
                  const wordThreshold = wIdx / Math.max(words.length, 1);
                  const revealed = idx === 0
                    ? localP >= wordThreshold * 0.85 || progress < 0.02
                    : localP >= wordThreshold * 0.85;
                  const isHighlighted =
                    Boolean(highlightLower) &&
                    highlightLower.includes(word.toLowerCase().replace(/[^a-z0-9-]/g, ''));

                  return (
                    <span
                      key={wIdx}
                      style={{
                        color: isHighlighted ? accentColor : '#0b0b0c',
                        opacity: revealed ? 1 : 0.24,
                        transition: 'opacity 0.22s ease',
                      }}
                      className="inline-block"
                    >
                      {word}
                    </span>
                  );
                })}
              </p>
            </div>

            {/* Bottom pointer tail on the final visible bubble pointing toward the avatar */}
            {idx === bubbles.length - 1 && (
              <>
                <span
                  aria-hidden="true"
                  style={{
                    left: side === 'left' ? '26%' : '74%',
                    top: 'calc(100% - 2px)',
                    width: '24px',
                    height: '16px',
                    background: DITHER_BG,
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    transform: 'translate(calc(-50% + 6px), 6px)',
                  }}
                  className="absolute -z-20 pointer-events-none"
                />
                <span
                  aria-hidden="true"
                  style={{
                    left: side === 'left' ? '26%' : '74%',
                    top: 'calc(100% - 2px)',
                    width: '24px',
                    height: '16px',
                    backgroundColor: '#fbfbf8',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    transform: 'translateX(-50%)',
                  }}
                  className="absolute -z-10 pointer-events-none"
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );

  const showcaseColumn = (
    <div
      className={`md:col-span-8 space-y-6 ${
        side === 'left' ? 'order-1 md:order-2' : ''
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className={`font-mono text-xs uppercase tracking-widest ${eyebrowClass}`}>
            {eyebrow}
          </span>
          <h3 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mt-1">
            {title}
          </h3>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs tracking-wider uppercase transition-colors shadow-lg ${buttonClass}`}
        >
          <span>View Project</span>
          <ArrowRight size={14} />
        </a>
      </div>

      <div
        className={`rounded-2xl overflow-hidden shadow-2xl aspect-[16/10] ${mockupFrameClass}`}
        style={{
          transform: `translate3d(0, ${(0.5 - progress) * 14}px, 0)`,
          transition: 'transform 0.12s linear',
        }}
      >
        <img
          src={mockupSrc}
          alt={mockupAlt}
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );

  return (
    <section
      id={id}
      ref={trackRef}
      className={`relative h-[230vh] w-full ${bgClass} ${textClass}`}
    >
      <div className="sticky top-0 h-screen w-full flex items-center px-6 md:px-16">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {side === 'left' ? (
            <>
              {bubblesColumn}
              {showcaseColumn}
            </>
          ) : (
            <>
              {showcaseColumn}
              {bubblesColumn}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
