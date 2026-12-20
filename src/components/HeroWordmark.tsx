import React from 'react';

interface HeroWordmarkProps {
  className?: string;
}

/**
 * Hero tagline: "I Derive Innovative Solutions"
 * - Mobile: +20% larger and lowered slightly (pt-24) so it sits cleanly below the navbar.
 * - Desktop: crisp balanced display scale.
 * - NO yellow highlight box (pure typography).
 * - First two lines ("I Derive" / "Innovative") use custom DeepakChamferSans (.font-display).
 * - Final line ("Solutions") uses thin, wide Syne (.font-accent, weight 400).
 */
export const HeroWordmark: React.FC<HeroWordmarkProps> = ({ className = '' }) => {
  return (
    <h1
      className={`select-none pt-24 sm:pt-24 md:pt-0 text-[clamp(3.8rem,12.8vw,8.6rem)] md:text-[clamp(3.2rem,9.7vw,8.6rem)] leading-[0.88] ${className}`}
      aria-label="I Derive Innovative Solutions"
    >
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.88]">
        I Derive
      </span>
      <span className="block font-display font-bold tracking-[-0.03em] leading-[0.88] mt-1">
        Innovative
      </span>
      <span className="block font-accent font-normal tracking-[0.06em] leading-[1.05] mt-2.5 sm:mt-3 text-[0.49em] opacity-94">
        Solutions
      </span>
    </h1>
  );
};
