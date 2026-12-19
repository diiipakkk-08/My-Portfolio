import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - Massively enlarged scale (~2x larger) so it dominates the hero frame.
 * - On mobile, place this component at the TOP of #about (above the cutout).
 * - NO yellow highlight box (pure typography).
 * - First two lines ("I Derive" / "Innovative") use custom DeepakChamferSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`select-none text-[clamp(3.9rem,13.5vw,12rem)] leading-[0.86] ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      <span className="block font-display font-bold tracking-[-0.035em] leading-[0.86]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.035em] leading-[0.86] mt-1 sm:mt-2">
        Innovative
      </span>
      <span className="block font-accent font-normal tracking-[0.06em] leading-[1.04] mt-3 sm:mt-4 text-[0.46em] opacity-95">
        Solutions
      </span>
    </h1>
  );
};
