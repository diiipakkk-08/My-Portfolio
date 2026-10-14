import React from 'react';

interface NavbarProps {
  activeSlide: number;
  onNavigate: (index: number) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSlide, onNavigate }) => {
  // Slides 2 (Projects) and 4 (Connect) have dark backgrounds, others are light
  const isDarkSlide = activeSlide === 2 || activeSlide === 4;
  const textColor = isDarkSlide ? 'text-white' : 'text-neutral-950';
  const inactiveColor = isDarkSlide ? 'text-white/50 hover:text-white' : 'text-neutral-900/50 hover:text-neutral-950';

  const slides = [
    { label: 'ABOUT', num: '01' },
    { label: 'VISION', num: '02' },
    { label: 'PROJECTS', num: '03' },
    { label: 'SKILLS', num: '04' },
    { label: 'CONNECT', num: '05' },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-transparent pointer-events-none">
      <div className="w-full px-6 md:px-12 h-20 flex items-center justify-between pointer-events-auto">
        {/* Brand / Logo */}
        <button
          onClick={() => onNavigate(0)}
          className={`text-base md:text-lg font-bold tracking-widest uppercase transition-colors cursor-pointer font-sans ${textColor}`}
        >
          DEEPAK SHAW
        </button>

        {/* Minimal Nav Links */}
        <nav className="flex items-center gap-3 sm:gap-6 md:gap-8 text-xs md:text-sm font-medium tracking-wider">
          {slides.map((s, idx) => (
            <button
              key={s.num}
              onClick={() => onNavigate(idx)}
              className={`transition-all cursor-pointer ${
                activeSlide === idx
                  ? `${textColor} font-semibold underline underline-offset-8 decoration-2`
                  : inactiveColor
              }`}
            >
              <span className="sm:inline hidden text-neutral-400">{s.num} / </span>
              <span>{s.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
