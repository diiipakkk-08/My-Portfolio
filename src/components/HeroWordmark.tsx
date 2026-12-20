import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - Mobile: +20% larger with clean top spacing so it never touches the navbar.
 * - Desktop: +10% larger than v24/v25 for strong balanced visual weight.
 * - NO yellow highlight box (pure typography).
 * - First two lines ("I Derive" / "Innovative") use custom DeepakChamferSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`select-none pt-14 sm:pt-16 md:pt-0 text-[clamp(3.35rem,11.2vw,8.3rem)] md:text-[clamp(3.2rem,9.7vw,8.3rem)] leading-[0.89] ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.89]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.89] mt-1">
        Innovative
      </span>
      <span className="block font-accent font-normal tracking-[0.06em] leading-[1.05] mt-2.5 sm:mt-3 text-[0.49em] opacity-94">
        Solutions
      </span>
    </h1>
  );
};
