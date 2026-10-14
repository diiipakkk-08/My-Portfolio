import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

/**
 * NavbarProps defines the data passed into this Navbar component:
 * - activeSection: string ID of the currently active section (e.g. 'about', 'vision')
 * - onNavigate: function to smoothly scroll to a target section
 */
interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  // State to track if the mobile 3-line hamburger menu is open or closed
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // List of all 5 navigation links with their labels and section IDs
  const navLinks = [
    { id: 'about', label: 'ABOUT', num: '01' },
    { id: 'vision', label: 'VISION', num: '02' },
    { id: 'projects', label: 'PROJECTS', num: '03' },
    { id: 'skills', label: 'SKILLS', num: '04' },
    { id: 'connect', label: 'CONNECT', num: '05' },
  ];

  // Helper to handle link clicks: scroll to section and close mobile menu
  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  // Sections with dark backgrounds: projects (#0a0a0a) and connect (#0a0a0a)
  const isDarkSection = activeSection === 'projects' || activeSection === 'connect';
  const navTextColor = isDarkSection ? 'text-white' : 'text-neutral-950';

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-transparent transition-colors duration-300 pointer-events-none">
      <div className="w-full px-6 md:px-12 h-20 flex items-center justify-between pointer-events-auto">
        {/* Brand / Logo (Clicking it scrolls to the top about section) */}
        <button
          onClick={() => handleLinkClick('about')}
          className={`text-base md:text-lg font-bold tracking-widest uppercase transition-colors cursor-pointer font-sans ${navTextColor}`}
        >
          DEEPAK SHAW
        </button>

        {/* Desktop Navigation Links (Visible on screens 768px and wider) */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-xs md:text-sm font-medium tracking-wider">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`transition-all cursor-pointer ${
                activeSection === link.id
                  ? `${navTextColor} font-semibold underline underline-offset-8 decoration-2`
                  : isDarkSection
                  ? 'text-white/60 hover:text-white'
                  : 'text-neutral-900/60 hover:text-neutral-950'
              }`}
            >
              <span className="text-neutral-400 font-mono">{link.num} / </span>
              <span>{link.label}</span>
            </button>
          ))}
        </nav>

        {/* Mobile Hamburger Button (Classic 3-line icon, visible on small screens) */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`md:hidden p-2 rounded-lg cursor-pointer transition-colors ${navTextColor}`}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Slide-out Menu (Appears when 3-line hamburger is clicked on mobile) */}
      {mobileMenuOpen && (
        <div className="md:hidden pointer-events-auto bg-neutral-950/95 backdrop-blur-xl border-b border-neutral-800 px-6 py-6 space-y-4 animate-fade-in-up shadow-2xl">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`block w-full text-left py-2.5 text-sm font-medium tracking-wider transition-colors cursor-pointer ${
                activeSection === link.id
                  ? 'text-[#FFE600] font-bold pl-2 border-l-2 border-[#FFE600]'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              <span className="text-neutral-500 font-mono text-xs">{link.num} // </span>
              <span>{link.label}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
