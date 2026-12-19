import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - Enlarged scale so it commands substantial space across mobile & desktop.
 * - NO yellow highlight box (pure typography).
 * - First two lines ("I Derive" / "Innovative") use custom DeepakChamferSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`select-none text-[clamp(3.35rem,11.6vw,9.4rem)] ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.90]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.90] mt-1">
        Innovative
      </span>
      <span className="block font-accent leading-[1.06] mt-3 sm:mt-4 text-[0.50em] opacity-92">
        Solutions
      </span>
    </h1>
  );
};
