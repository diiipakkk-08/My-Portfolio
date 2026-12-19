import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - Balanced 120% scale so it never collides with the hero cutout.
 * - On mobile, place at the TOP of #about; cutout layers cleanly above (z-30) only if near.
 * - NO yellow highlight box (pure typography).
 * - First two lines ("I Derive" / "Innovative") use custom DeepakChamferSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`relative z-20 select-none text-[clamp(2.55rem,7.8vw,6.8rem)] leading-[0.91] ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.91]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.91] mt-1">
        Innovative
      </span>
      <span className="block font-accent font-normal tracking-[0.06em] leading-[1.06] mt-2.5 text-[0.49em] opacity-94">
        Solutions
      </span>
    </h1>
  );
};
