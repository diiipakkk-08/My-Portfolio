import React from 'react';

/**
 * Oversized dot-matrix editorial footer wordmark.
 * - Letters are rendered as a bold dot-matrix/halftone pattern using radial-gradient dots.
 * - Solid background band (z-30) with generous padding masks GlobalColumnLines cleanly
 *   beneath the text and its surrounding letter padding.
 */
export const DotMatrixFooter: React.FC = () => {
  return (
    <footer
      aria-label="Engineering Developer Solutions"
      className="relative z-30 w-full overflow-hidden bg-[#141416] border-t border-[#F7F5EE]/15 py-6 sm:py-8 md:py-10 px-4 sm:px-8"
    >
      <div className="mx-auto flex w-full items-center justify-center">
        <span
          className="font-display font-bold uppercase tracking-[0.02em] leading-[0.95] text-center sm:whitespace-nowrap select-none px-2 py-2"
          style={{
            fontSize: 'clamp(1.65rem, 7.6vw, 7.8rem)',
            backgroundImage:
              'radial-gradient(circle, #F7F5EE 1.65px, transparent 1.95px)',
            backgroundSize: '5px 5px',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
          }}
        >
          ENGINEERING · DEVELOPER · SOLUTIONS
        </span>
      </div>
    </footer>
  );
};
