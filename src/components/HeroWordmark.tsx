import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - First two lines ("I Derive" / "Innovative") use the bold pixel-notched display treatment.
 * - Final line ("Solutions") uses the clean companion sans (DM Sans) for sharp contrast.
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`select-none ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      {/* Line 1: Pixel-notched display */}
      <span className="block font-display font-bold tracking-[-0.035em] leading-[0.94]">
        <span className="relative inline-block">
          I
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 h-[0.11em] w-[0.11em] bg-[#1B4FD8]"
          />
        </span>{' '}
        <span className="relative inline-block">
          Derive
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 right-0 h-[0.1em] w-[0.1em] bg-[#F4C430]"
          />
        </span>
      </span>

      {/* Line 2: Pixel-notched display with Marigold highlight */}
      <span className="block font-display font-bold tracking-[-0.035em] leading-[0.96] mt-1">
        <span className="relative inline-block px-2 -mx-1 bg-[#F4C430] text-[#141416] rounded-[4px] shadow-[4px_4px_0px_#141416]">
          Innovative
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 h-2 w-2 bg-[#1B4FD8]"
          />
        </span>
      </span>

      {/* Line 3: Companion sans (DM Sans) */}
      <span className="block font-body font-medium tracking-[-0.02em] leading-[1.08] mt-3 text-[0.58em] opacity-90">
        Solutions
      </span>
    </h1>
  );
};
