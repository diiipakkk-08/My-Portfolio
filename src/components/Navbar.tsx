import React from 'react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const isLightBg = activeSection === 'intro' || activeSection === 'learnopia' || activeSection === 'all-work' || activeSection === 'journey';
  const textColor = isLightBg ? 'text-neutral-950' : 'text-white';
  const subColor = isLightBg ? 'text-neutral-600' : 'text-white/70';

  return (
    <header className="absolute top-0 inset-x-0 z-50 bg-transparent pointer-events-none transition-colors duration-300">
      <div className="w-full px-6 md:px-12 h-20 flex items-center justify-between pointer-events-auto">
        {/* Left side: Deepak Shaw / Software Engineer */}
        <button
          onClick={() => onNavigate('about')}
          className="text-left cursor-pointer group"
        >
          <div className={`text-lg sm:text-xl md:text-2xl font-black tracking-tight leading-tight transition-colors ${textColor}`}>
            Deepak Shaw
          </div>
          <div className={`text-xs sm:text-sm md:text-base font-medium tracking-wide transition-colors ${subColor}`}>
            Software Engineer
          </div>
        </button>

        {/* Right upper corner: Connect button */}
        <button
          onClick={() => onNavigate('connect')}
          className={`min-h-[48px] md:min-h-[54px] px-6 md:px-8 text-xs sm:text-sm font-bold tracking-wider uppercase rounded-full border transition-all duration-200 cursor-pointer shadow-sm active:translate-y-px ${
            isLightBg
              ? 'bg-neutral-950 text-white hover:bg-neutral-800'
              : 'border border-white/40 text-white bg-white/10 backdrop-blur-md hover:bg-white hover:text-[#0047FF]'
          }`}
        >
          Connect
        </button>
      </div>
    </header>
  );
};
