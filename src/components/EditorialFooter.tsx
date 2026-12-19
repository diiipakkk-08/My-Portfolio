import React from 'react';

const WORD = 'DEVELOPER'.split('');

/**
 * Editorial black/white checkerboard transition strip + mirrored "DEVELOPER" footer strip.
 * - Matches the bold checkered pixel separation border style from image_0ede27.
 * - Solid #F7F5EE background at z-30 hides GlobalColumnLines cleanly beneath the strip.
 * - Renders "DEVELOPER" in custom DeepakChamferSans (.font-display), mirrored horizontally,
 *   with equal letter spacing spanning the entire viewport width.
 */
export const EditorialFooter: React.FC = () => {
  return (
    <footer
      aria-label="Developer"
      className="relative z-30 w-full overflow-hidden bg-[#F7F5EE] text-[#141416] select-none"
    >
      {/* Crisp 2-row black/white checkerboard pixel transition strip */}
      <div
        aria-hidden="true"
        className="w-full h-[28px] sm:h-[36px] md:h-[44px]"
        style={{
          backgroundImage: `
            linear-gradient(45deg, #141416 25%, transparent 25%),
            linear-gradient(-45deg, #141416 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #141416 75%),
            linear-gradient(-45deg, transparent 75%, #141416 75%)
          `,
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 0 14px, 14px -14px, -14px 0px',
          backgroundColor: '#F7F5EE',
        }}
      />

      {/* White bottom strip with mirrored, evenly spaced DEVELOPER */}
      <div className="w-full bg-[#F7F5EE] px-4 sm:px-8 md:px-12 py-3 sm:py-4 md:py-5">
        <div
          className="flex w-full items-center justify-between font-display font-bold leading-none"
          style={{
            transform: 'scaleX(-1)',
            fontSize: 'clamp(2.2rem, 7.2vw, 6.2rem)',
          }}
        >
          {WORD.map((ch, i) => (
            <span key={`${ch}-${i}`} className="inline-block text-center">
              {ch}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
};
