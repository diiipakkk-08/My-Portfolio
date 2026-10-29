import React from 'react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const isLightBg = activeSection === 'intro' || activeSection === 'learnopia' || activeSection === 'all-work';
  const textColor = isLightBg ? 'text-neutral-950' : 'text-white';
  const subColor = isLightBg ? 'text-neutral-600' : 'text-white/70';

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-transparent pointer-events-none transition-colors duration-300">
      <div className="w-full px-6 md:px-12 h-20 flex items-center justify-between pointer-events-auto">
        {/* Left side: Deepak Shaw / Software Engineer */}
        <button
          onClick={() => onNavigate('about')}
          className="text-left cursor-pointer group"
        >
          <div className={`text-base md:text-lg font-black tracking-tight leading-tight transition-colors ${textColor}`}>
            Deepak Shaw
          </div>
          <div className={`text-xs font-medium tracking-wide transition-colors ${subColor}`}>
            Software Engineer
          </div>
        </button>

        {/* Right upper corner: Connect button */}
        <button
          onClick={() => onNavigate('connect')}
          className={`text-xs md:text-sm font-bold tracking-wider uppercase px-5 py-2 rounded-full transition-all duration-200 cursor-pointer shadow-sm ${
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
