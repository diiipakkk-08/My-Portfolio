import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - Sweet-spot scale (slightly bigger than v23 without touching the hero cutout).
 * - NO yellow highlight box (pure typography).
 * - First two lines ("I Derive" / "Innovative") use custom DeepakChamferSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`select-none text-[clamp(2.85rem,8.8vw,7.5rem)] leading-[0.90] ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.90]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.90] mt-1">
        Innovative
      </span>
      <span className="block font-accent font-normal tracking-[0.06em] leading-[1.05] mt-2.5 text-[0.49em] opacity-94">
        Solutions
      </span>
    </h1>
  );
};
