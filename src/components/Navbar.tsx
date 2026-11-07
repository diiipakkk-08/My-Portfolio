import React from 'react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const isLightBg = activeSection === 'intro' || activeSection === 'skills' || activeSection === 'writing';
  const textColor = isLightBg ? 'text-neutral-950' : 'text-white';
  const subColor = isLightBg ? 'text-neutral-600' : 'text-white/70';
  const headerTone = activeSection === 'writing'
    ? 'border-black/10 bg-[#FFDE3D]/85'
    : isLightBg
      ? 'border-black/10 bg-[#F7F7F3]/85'
      : 'border-white/10 bg-[#10131C]/20';
  const navItems = [
    { label: 'About', id: 'intro', active: activeSection === 'intro' || activeSection === 'about' },
    { label: 'Projects', id: 'projects', active: activeSection === 'projects' },
    { label: 'Skills', id: 'skills', active: activeSection === 'skills' },
  ];

  return (
    <header className={`fixed top-0 left-0 w-full z-50 border-b backdrop-blur-lg pointer-events-none transition-colors duration-300 ${headerTone}`}>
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

        <div className="flex items-center gap-3 md:gap-7">
          <nav aria-label="Main navigation" className="hidden items-center gap-5 md:flex">
            {navItems.map((item) => <button key={item.id} type="button" onClick={() => onNavigate(item.id)} aria-current={item.active ? 'page' : undefined} className={`relative py-2 text-[10px] font-bold uppercase tracking-[.12em] transition-colors hover:text-[#2860E8] ${textColor} ${item.active ? 'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#2860E8]' : ''}`}>{item.label}</button>)}
          </nav>
          <button
          onClick={() => onNavigate('connect')}
          className={`text-[10px] md:text-xs font-bold tracking-wider uppercase px-4 md:px-5 py-2 rounded-full transition-all duration-200 cursor-pointer shadow-sm ${
            isLightBg
              ? 'bg-neutral-950 text-white hover:bg-[#2860E8]'
              : 'border border-white/45 text-white bg-white/10 backdrop-blur-md hover:bg-[#FFDE3D] hover:text-[#10131C]'
          }`}
        >
          Connect
          </button>
        </div>
      </div>
    </header>
  );
};
