import React from 'react';

interface HeroWordmarkProps {
  /** Override color (defaults to currentColor) */
  className?: string;
}

/**
 * Pixel-notched custom display headline for the Hero section ("I solve real problems.").
 * Uses crisp geometric display typography paired with deliberate square pixel-notch bites
 * matching the 4x4 dithered speech-bubble system across the portfolio.
 * Zero external font downloads required — razor-sharp on mobile and desktop.
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`font-display font-bold tracking-[-0.04em] leading-[0.94] select-none ${className}`}
      aria-label="I solve real problems."
    >
      <span className="inline-flex items-baseline gap-[0.22em] flex-wrap">
        <span className="relative inline-block">
          I
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 h-[0.12em] w-[0.12em] bg-[#1B4FD8]"
          />
        </span>
        <span className="relative inline-block px-2 -mx-0.5 bg-[#F4C430] text-[#141416] rounded-[4px] shadow-[4px_4px_0px_#141416]">
          solve
          {/* Crisp pixel-notched corner detail */}
          <span
            aria-hidden="true"
            className="absolute -top-1 -left-1 h-2 w-2 bg-[#1B4FD8]"
          />
        </span>
      </span>
      <br />
      <span className="inline-flex items-baseline gap-[0.22em] flex-wrap">
        <span>real</span>
        <span className="relative inline-block">
          problems
          <span
            aria-hidden="true"
            className="inline-block ml-[0.06em] h-[0.18em] w-[0.18em] bg-[#F4C430] align-baseline"
          />
        </span>
      </span>
    </h1>
  );
};
