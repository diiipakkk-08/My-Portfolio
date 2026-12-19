import React from 'react';

/**
 * Single continuous vertical-column line overlay spanning the ENTIRE viewport height.
 * Guarantees top-to-bottom vertical hairlines NEVER break or shift between sections.
 * Includes the chosen Option C look: subtle alternating column wash + fine analog film grain.
 *
 * Mount ONCE inside the root wrapper in App.tsx (above background colors, below content).
 */
export const GlobalColumnLines: React.FC = () => {
  const noiseSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">
      <filter id="n">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width="100%" height="100%" filter="url(#n)" opacity="0.55"/>
    </svg>`
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {/* Continuous 4-column vertical hairlines & subtle tonal column wash */}
      <div className="mx-auto grid h-full w-full max-w-[1440px] grid-cols-4 border-x border-current/[0.08] mix-blend-difference">
        <div className="border-r border-white/[0.11] bg-white/[0.015]" />
        <div className="border-r border-white/[0.11] bg-transparent" />
        <div className="border-r border-white/[0.11] bg-white/[0.015]" />
        <div className="bg-transparent" />
      </div>

      {/* Subtle fine analog film noise */}
      <div
        className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,${noiseSvg}")`,
          backgroundSize: '160px 160px',
        }}
      />
    </div>
  );
};
