import React from 'react';

interface DitherDividerProps {
  topColor: string;
  bottomColor: string;
  heightPx?: number;
}

/**
 * Crisp 2-row micro-dithered pixel transition seam between colored sections
 * (matches the reference seam in image_0fca64.png).
 * Example: <DitherDivider topColor="#F7F5EE" bottomColor="#132E2B" />
 */
export const DitherDivider: React.FC<DitherDividerProps> = ({
  topColor,
  bottomColor,
  heightPx = 12,
}) => {
  const cell = Math.max(4, Math.round(heightPx / 3));
  const bgSize = cell * 2;
  return (
    <div
      aria-hidden="true"
      className="relative z-20 w-full pointer-events-none select-none"
      style={{
        height: `${heightPx}px`,
        backgroundColor: topColor,
        backgroundImage: `
          linear-gradient(45deg, ${bottomColor} 25%, transparent 25%),
          linear-gradient(-45deg, ${bottomColor} 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, ${bottomColor} 75%),
          linear-gradient(-45deg, transparent 75%, ${bottomColor} 75%)
        `,
        backgroundSize: `${bgSize}px ${bgSize}px`,
        backgroundPosition: `0 0, 0 ${cell}px, ${cell}px -${cell}px, -${cell}px 0px`,
      }}
    />
  );
};
