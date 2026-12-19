import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - Balanced 150% scale (not oversized, still commands strong presence).
 * - On mobile, place at the TOP of #about above the cutout.
 * - NO yellow highlight box (pure typography).
 * - First two lines ("I Derive" / "Innovative") use custom DeepakChamferSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`relative z-20 select-none text-[clamp(3.9rem,13.5vw,12rem)] leading-[0.89] ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.89]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.89] mt-1">
        Innovative
      </span>
      <span className="block font-accent leading-[1.06] mt-3 text-[0.48em] opacity-94">
        Solutions
      </span>
    </h1>
  );
};
