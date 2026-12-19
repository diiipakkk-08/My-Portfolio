import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - NO yellow highlight box (clean pure typography).
 * - First two lines ("I Derive" / "Innovative") use the custom DeepakNotchedSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1 className={`select-none ${className}`} aria-label="I Derive Innovative Solutions">
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.95]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.95] mt-1">
        Innovative
      </span>
      <span className="block font-accent font-normal tracking-[0.06em] leading-[1.08] mt-3 text-[0.52em] opacity-90">
        Solutions
      </span>
    </h1>
  );
};
