import React, { useEffect, useRef, useState } from 'react';

export interface JourneyEntry {
  heading: string;
  line: string;
}

const DEFAULT_ENTRIES: JourneyEntry[] = [
  {
    heading: 'First Year',
    line: 'Found my people and stepped up as Class Rep.',
  },
  {
    heading: 'Rough Patch',
    line: 'Skipped lectures, drifted, then learned to reset.',
  },
  {
    heading: 'Campus Tools',
    line: 'Built a marketplace and tracker my friends actually used.',
  },
  {
    heading: 'Shipping Live',
    line: 'Moved from side projects to real production systems.',
  },
];

interface JourneyLogProps {
  entries?: JourneyEntry[];
  id?: string;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

/**
 * Stripped-back scrolling Journey section:
 * - Zero commit hashes, zero numbered prefixes, zero colored pill tags.
 * - Each point has just a 1–2 word heading and 1 short line.
 * - Points blur in from below, sharpen in the center, and blur out scrolling up.
 * - Designed to sit beside the narrator cutout so the avatar does the storytelling.
 */
export const JourneyLog: React.FC<JourneyLogProps> = ({
  entries = DEFAULT_ENTRIES,
  id = 'journey',
}) => {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [states, setStates] = useState(() =>
    entries.map(() => ({ opacity: 1, blur: 0, scale: 1 }))
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onMq);
    return () => mq.removeEventListener('change', onMq);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStates(entries.map(() => ({ opacity: 1, blur: 0, scale: 1 })));
      return;
    }

    let rafId = 0;
    const update = () => {
      const vh = window.innerHeight || 900;
      const next = entries.map((_, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return { opacity: 0.2, blur: 4, scale: 0.98 };
        const rect = el.getBoundingClientRect();
        const center = (rect.top + rect.height * 0.5) / vh;
        // Sharp inside [0.30 .. 0.70], gently blurred above and below
        const dist = Math.max(0, Math.abs(center - 0.5) - 0.16);
        const focus = clamp(1 - dist / 0.34, 0, 1);
        const smooth = focus * focus * (3 - 2 * focus);
        return {
          opacity: clamp(0.18 + smooth * 0.82, 0.18, 1),
          blur: (1 - smooth) * 4.5,
          scale: 0.97 + smooth * 0.03,
        };
      });
      setStates(next);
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
  }, [entries, prefersReducedMotion]);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="relative w-full bg-[#132E2B] text-[#F7F5EE] px-6 md:px-16 py-24 md:py-32 overflow-x-clip"
    >
      <div className="relative z-20 mx-auto w-full max-w-6xl">
        <h2
          id={`${id}-heading`}
          className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mb-14 md:mb-20"
        >
          Journey
        </h2>

        <div className="relative max-w-xl border-l border-[#F7F5EE]/20 pl-7 md:pl-10 space-y-20 md:space-y-28 py-8">
          {entries.map((entry, idx) => {
            const st = states[idx] ?? { opacity: 1, blur: 0, scale: 1 };
            return (
              <div
                key={entry.heading}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                style={{
                  opacity: st.opacity,
                  filter: st.blur > 0.15 ? `blur(${st.blur.toFixed(2)}px)` : 'none',
                  transform: `translate3d(0, 0, 0) scale(${st.scale.toFixed(3)})`,
                  willChange: prefersReducedMotion ? 'auto' : 'opacity, filter, transform',
                }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] md:-left-[45px] top-2.5 h-2.5 w-2.5 rounded-full bg-[#F4C430]"
                />
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F7F5EE]">
                  {entry.heading}
                </h3>
                <p className="mt-2 text-base sm:text-lg text-[#F7F5EE]/72 leading-relaxed">
                  {entry.line}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
