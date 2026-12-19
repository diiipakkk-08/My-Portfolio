import React from 'react';

const WORD = 'DEVELOPER'.split('');

/**
 * Editorial 2-row BIG-pixel checkerboard separator + tight full-width mirrored "DEVELOPER" strip.
 * - z-40 opaque #F7F5EE strip masks BOTH the GlobalColumnLines AND the bottom of the
 *   #connect salute cutout so the cutout tucks neatly behind the checkered transition.
 */
export const EditorialFooter: React.FC = () => {
  return (
    <footer
      aria-label="Developer"
      className="relative z-40 w-full overflow-hidden bg-[#F7F5EE] text-[#141416] select-none"
    >
      {/* Exactly 2 rows of BIG alternating black/white pixel squares */}
      <div
        aria-hidden="true"
        className="checker-strip-v24 w-full h-[48px] sm:h-[64px] md:h-[76px]"
        style={{
          backgroundImage: `
            linear-gradient(45deg, #141416 25%, transparent 25%),
            linear-gradient(-45deg, #141416 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #141416 75%),
            linear-gradient(-45deg, transparent 75%, #141416 75%)
          `,
          backgroundSize: '48px 48px',
          backgroundPosition: '0 0, 0 24px, 24px -24px, -24px 0px',
          backgroundColor: '#F7F5EE',
        }}
      />

      {/* Responsive CSS override for crisp 2-row squares on tablet & desktop */}
      <style>{`
        @media (min-width: 640px) {
          .checker-strip-v24 {
            background-size: 64px 64px !important;
            background-position: 0 0, 0 32px, 32px -32px, -32px 0px !important;
          }
        }
        @media (min-width: 768px) {
          .checker-strip-v24 {
            background-size: 76px 76px !important;
            background-position: 0 0, 0 38px, 38px -38px, -38px 0px !important;
          }
        }
      `}</style>

      {/* Tight, compact white strip with oversized mirrored, evenly spaced DEVELOPER */}
      <div className="w-full bg-[#F7F5EE] px-2 sm:px-4 md:px-6 pt-1 pb-1 sm:pt-1.5 sm:pb-1.5">
        <div
          className="flex w-full items-center justify-between font-display font-bold leading-[0.82]"
          style={{
            transform: 'scaleX(-1)',
            fontSize: 'clamp(2.8rem, 11.2vw, 9.6rem)',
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
