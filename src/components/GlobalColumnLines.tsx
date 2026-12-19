import React from 'react';

/**
 * Single continuous vertical-column line overlay spanning the ENTIRE viewport height.
 * - Mobile (< 768px): 4 evenly spaced columns
 * - Tablet (768px - 1023px): 8 evenly spaced columns
 * - Desktop (>= 1024px): 12 evenly spaced columns
 * Noticeable alternating consecutive column shades (dark tint vs light wash) + crisp
 * neutral gray dividers so bands stay clearly differentiated on EVERY background:
 * Ink Blue, Warm Paper, Campus Marketplace, Deep Forest, Warm Marigold, and Ink Charcoal.
 */
export const GlobalColumnLines: React.FC = () => {
  const noiseSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">
      <filter id="n">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width="100%" height="100%" filter="url(#n)" opacity="0.5"/>
    </svg>`
  );

  const cols = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      <div className="h-full w-full grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12">
        {cols.map((i) => {
          const visibilityClass =
            i >= 8 ? 'hidden lg:block' : i >= 4 ? 'hidden md:block' : 'block';
          const isDarkBand = i % 2 === 0;
          return (
            <div
              key={i}
              className={`${visibilityClass} h-full border-r last:border-r-0`}
              style={{
                backgroundColor: isDarkBand
                  ? 'rgba(18, 18, 22, 0.085)'
                  : 'rgba(255, 255, 255, 0.045)',
                borderColor: 'rgba(128, 128, 134, 0.28)',
              }}
            />
          );
        })}
      </div>

      {/* Subtle fine analog film grain */}
      <div
        className="absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage: `url("data:image/svg+xml,${noiseSvg}")`,
          backgroundSize: '160px 160px',
        }}
      />
    </div>
  );
};
