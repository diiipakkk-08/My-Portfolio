import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Reveal } from './components/Reveal';
import { InteractiveAvatar } from './components/InteractiveAvatar';
import { ProjectShowcaseSection } from './components/ProjectShowcaseSection';
import { AllWorkShowcase } from './components/AllWorkShowcase';
import { GlobalColumnLines } from './components/GlobalColumnLines';
import { HeroWordmark } from './components/HeroWordmark';
import { JourneyLog } from './components/JourneyLog';
import { DitherDivider } from './components/DitherDivider';
import { SoundToggle } from './components/SoundToggle';
import { ScrollWordReveal } from './components/ScrollWordReveal';
import { CustomCursor } from './components/CustomCursor';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { ExternalLink } from 'lucide-react';

const PROJECT_BUBBLES = {
  kavach: [
    { eyebrow: 'The Problem', text: 'Unknown sites and hidden file metadata silently compromise privacy every day.', highlight: 'silently compromise privacy' },
    { eyebrow: 'How I Solved It', text: 'Built a local-first extension that strips EXIF tags and flags risks before anything leaves your device.', highlight: 'local-first before anything' },
    { eyebrow: 'Tech Stack', text: 'Browser extension, client-side metadata parser, and local Ollama vision AI.', highlight: 'Ollama vision AI' },
    { eyebrow: 'The Impact', text: 'Installed in my own browser and used daily to keep every upload safe.', highlight: 'used daily safe' },
  ],
  campus: [
    { eyebrow: 'The Problem', text: 'Students struggled to sell old books, gear, and engineering essentials across campus.', highlight: 'old books engineering' },
    { eyebrow: 'How I Solved It', text: 'Built a verified student-only platform to list items, discover deals, and chat directly.', highlight: 'verified student-only chat' },
    { eyebrow: 'Tech Stack', text: 'React web app with institutional email auth and real-time peer-to-peer messaging.', highlight: 'React peer-to-peer messaging' },
    { eyebrow: 'The Impact', text: 'Adopted across my entire college campus — 100+ active students and 50+ trades.', highlight: 'entire college 100+ 50+' },
  ],
  learnopia: [
    { eyebrow: 'The Problem', text: 'Scattered study materials and constant distractions broke student focus across devices.', highlight: 'Scattered distractions focus' },
    { eyebrow: 'How I Solved It', text: 'Created a calm, distraction-free workspace that keeps coursework synced even offline.', highlight: 'calm synced offline' },
    { eyebrow: 'Tech Stack', text: 'React 19 + Capacitor for seamless web-to-native Android course syncing.', highlight: 'React Capacitor Android' },
    { eyebrow: 'The Impact', text: 'Used by my entire batch to stay focused and keep notes synced everywhere.', highlight: 'entire batch synced' },
  ],
};

export const App: React.FC = () => {
  useSmoothScroll(true);

  const [activeSection, setActiveSection] = useState<string>('about');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [introProgress, setIntroProgress] = useState(0);
  const introRef = useRef<HTMLElement>(null);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('deepak.shaw.btech@gmail.com');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      window.location.href = 'mailto:deepak.shaw.btech@gmail.com';
    }
  };

  // Continuous Scroll Listener for Smooth Avatar Transitions & Section ScrollSpy
  useEffect(() => {
    const sectionIds = ['about', 'intro', 'kavach', 'campus', 'learnopia', 'all-work', 'journey', 'connect'];

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const winH = window.innerHeight;

      // 1. Continuous Hero Scroll Progress (0 at top of page, 1 when section 2 reaches top)
      const hp = Math.min(Math.max(scrollY / winH, 0), 1);
      setHeroScrollProgress(hp);
      if (introRef.current) {
        const rect = introRef.current.getBoundingClientRect();
        const track = Math.max(1, rect.height - winH);
        setIntroProgress(Math.min(1, Math.max(0, -rect.top / track)));
      }

      // 3. Active Section ScrollSpy
      const scrollPos = scrollY + winH * 0.45;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative w-full overflow-x-clip bg-[#141416] font-body antialiased selection:bg-[#F4C430] selection:text-black">
      <GlobalColumnLines />
      {/* Dynamic Header */}
      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

      {/* =========================================================================
          SECTION 01: HERO LANDING (Electric Blue #0047FF)
          - Left: Massive Heading "I solve real-world problems."
          - Right: Large photo cutout waving hello
          ========================================================================= */}
      <section
        id="about"
        className="relative min-h-[100svh] w-full bg-[#1B4FD8] text-[#F7F5EE] overflow-hidden flex items-start md:items-end md:pb-24 px-6 md:px-16"
      >
        <div className="relative z-20 w-full max-w-7xl mx-auto flex flex-col justify-end md:grid md:grid-cols-12 md:items-end md:pt-28">
          {/* Left Column: Massive Tagline */}
          <div className="w-full md:col-span-7 flex flex-col justify-end md:pr-8 z-10">
            <Reveal variant="blur-in" delay={150} duration={850}>
              <HeroWordmark className="text-[#F7F5EE]" />
            </Reveal>
          </div>

          {/* Right Column: Reserved for the large Avatar */}
          <div className="hidden md:block md:col-span-5 w-full h-full" />
        </div>
      </section>

      {/* =========================================================================
          SECTION 02: INTRO STATEMENT (Clean White #FFFFFF)
          - Sticky pinned 100svh screen (overflow-x-clip keeps sticky intact!)
          - White screen fills 100% FIRST (progress === 0), then reveals word-by-word as you scroll
          ========================================================================= */}
      <DitherDivider topColor="#1B4FD8" bottomColor="#F7F5EE" />
      <section
        id="intro"
        ref={introRef}
        className="relative overflow-x-clip w-full h-[170svh] md:h-[190svh] bg-[#F7F5EE] text-[#141416]"
      >
        <div className="sticky top-0 min-h-[100svh] w-full flex items-center px-6 py-16 md:px-16 overflow-hidden">
          <div className="relative z-20 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left space reserved for the docked Avatar */}
            <div className="hidden md:block md:col-span-5 h-full" />

            {/* Right Text with Scroll Word Reveal driven strictly by pinned progress */}
            <div className="md:col-span-7 space-y-6 pb-[32svh] md:pb-0">
              <ScrollWordReveal
                progress={introProgress}
                text="I'm Deepak. I build full-stack web application solutions for businesses, innovate, and solve problems — endlessly curious to build and learn new things."
                className="text-[1.7rem] sm:text-4xl md:text-5xl font-body font-semibold tracking-tight leading-[1.16]"
                wordClassName={(word, index) => {
                  const clean = word.toLowerCase().replace(/[^a-z-]/g, '');
                  if (
                    clean === 'deepak' ||
                    clean === 'full-stack' ||
                    clean === 'solutions' ||
                    clean === 'innovate' ||
                    clean === 'solve'
                  ) {
                    return 'font-display';
                  }
                  return index >= 15 ? 'font-accent' : 'font-body';
                }}
              />
              <div
                className="transition-opacity duration-200"
                style={{ opacity: Math.min(1, Math.max(0, (introProgress - 0.6) / 0.4)) }}
              >
                <p className="font-body text-base sm:text-lg md:text-xl text-neutral-500 font-medium leading-relaxed max-w-2xl pt-2">
                  Computer Science major at BPPIMT, Kolkata — dedicated to solving real-world problems and building scalable solutions for businesses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DitherDivider topColor="#F7F5EE" bottomColor="#132E2B" />
      <ProjectShowcaseSection
        id="kavach"
        bgClass="bg-[#132E2B]"
        textClass="text-[#F7F5EE]"
        title="Kavach 2.0"
        href="https://github.com/diiipakkk-08/Kavach"
        buttonClass="bg-white text-neutral-950 hover:bg-[#FFE600]"
        mockupSrc="/projects/kavach.png"
        mockupAlt="Kavach 2.0 Project Cover"
        dualShowcase={{
          variant: 'phoneLeft',
          desktopClips: ['/showcases/kavach-desktop-1.mp4', '/showcases/kavach-desktop-2.mp4'],
          desktopPosters: ['/showcases/kavach-desktop-1-poster.webp', '/showcases/kavach-desktop-2-poster.webp'],
          mobileClips: ['/showcases/kavach-mobile-1.mp4', '/showcases/kavach-mobile-2.mp4'],
          mobilePosters: ['/showcases/kavach-mobile-1-poster.webp', '/showcases/kavach-mobile-2-poster.webp'],
          mobileNotchPaddingTop: '4.8%',
          mobileBgColor: '#00682d',
        }}
        side="right"
        accentColor="#0e6a9b"
        bubbles={PROJECT_BUBBLES.kavach}
      />

      <DitherDivider topColor="#132E2B" bottomColor="#F7F5EE" />
      <ProjectShowcaseSection
        id="campus"
        bgClass="bg-[#F7F5EE]"
        textClass="text-[#141416]"
        title="Campus Marketplace"
        href="https://github.com/diiipakkk-08"
        buttonClass="bg-neutral-950 text-white hover:bg-neutral-800"
        mockupSrc="/projects/campus.png"
        mockupAlt="Campus Marketplace Project Cover"
        dualShowcase={{
          variant: 'phoneRight',
          desktopClips: ['/showcases/campus-market-desktop-1.mp4', '/showcases/campus-market-desktop-2.mp4'],
          desktopPosters: ['/showcases/campus-market-desktop-1-poster.webp', '/showcases/campus-market-desktop-2-poster.webp'],
          mobileClips: ['/showcases/campus-market-mobile-1.mp4', '/showcases/campus-market-mobile-2.mp4'],
          mobilePosters: ['/showcases/campus-market-mobile-1-poster.webp', '/showcases/campus-market-mobile-2-poster.webp'],
          mobileNotchPaddingTop: '4.8%',
          mobileBgColor: '#ebf0f7',
        }}
        side="left"
        accentColor="#762ed2"
        bubbles={PROJECT_BUBBLES.campus}
      />

      <DitherDivider topColor="#F7F5EE" bottomColor="#F4C430" />
      <ProjectShowcaseSection
        id="learnopia"
        bgClass="bg-[#F4C430]"
        textClass="text-[#141416]"
        title="LearnOpia"
        href="https://github.com/diiipakkk-08"
        buttonClass="bg-neutral-950 text-white hover:bg-neutral-800"
        mockupSrc="/projects/learnopia.png"
        mockupAlt="LearnOpia Project Cover"
        dualShowcase={{
          variant: 'phoneLeft',
          desktopClips: ['/showcases/learnopia-desktop-1.mp4', '/showcases/learnopia-desktop-2.mp4'],
          desktopPosters: ['/showcases/learnopia-desktop-1-poster.webp', '/showcases/learnopia-desktop-2-poster.webp'],
          mobileClips: ['/showcases/learnopia-mobile-1.mp4', '/showcases/learnopia-mobile-2.mp4'],
          mobilePosters: ['/showcases/learnopia-mobile-1-poster.webp', '/showcases/learnopia-mobile-2-poster.webp'],
          mobileNotchPaddingTop: '4.8%',
          mobileBgColor: '#ffffff',
        }}
        side="right"
        accentColor="#90661f"
        bubbles={PROJECT_BUBBLES.learnopia}
      />
      {/* =========================================================================
          SECTION 06: ALL WORK GALLERY (Light Gray #F5F5F7)
          ========================================================================= */}
      <DitherDivider topColor="#F4C430" bottomColor="#F7F5EE" />
      <AllWorkShowcase
        projects={[
          {
            title: 'LearnOpia',
            year: '2025',
            tag: 'Education · Android sync',
            description: 'Focused coursework that stays in sync, even offline.',
            href: 'https://github.com/diiipakkk-08',
            image: '/projects/learnopia.png',
            imageAlt: 'LearnOpia',
          },
          {
            title: 'Campus Marketplace',
            year: '2025',
            tag: 'Campus commerce',
            description: 'A trusted student marketplace built for campus life.',
            href: 'https://github.com/diiipakkk-08',
            image: '/projects/campus.png',
            imageAlt: 'Campus Marketplace',
          },
          {
            title: 'Kavach 2.0',
            year: '2026',
            tag: 'Privacy · Local AI',
            description: 'Inspect sensitive files before they leave your device.',
            href: 'https://github.com/diiipakkk-08/Kavach',
            image: '/projects/kavach.png',
            imageAlt: 'Kavach',
          },
        ]}
      />

      <DitherDivider topColor="#F7F5EE" bottomColor="#132E2B" />
      <JourneyLog />
      <DitherDivider topColor="#132E2B" bottomColor="#141416" />

      {/* =========================================================================
          SECTION 07: CONNECT (Obsidian Black #0B0B0C)
          - Left: "Got a project? I'm taking on new work." + Direct links
          - Right: Avatar space (avatar waves goodbye!)
          ========================================================================= */}
      <section
        id="connect"
        className="relative min-h-[100svh] overflow-hidden w-full bg-[#141416] text-[#F7F5EE] flex flex-col justify-between pt-8 md:pt-16"
      >
        <div className="relative z-20 w-full max-w-7xl mx-auto my-auto grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center px-6 md:px-16 pb-[52svh] md:pb-12">
          {/* Left Content */}
          <div className="md:col-span-8 space-y-8">
            <Reveal variant="fade-left" delay={100}>
              <h2 className="font-display text-[2.35rem] sm:text-6xl md:text-8xl font-black tracking-tight leading-none text-white">
                Got a project? Let’s talk.
              </h2>
            </Reveal>

            <Reveal variant="fade-up" delay={150}>
              <p className="text-xl md:text-2xl text-neutral-400 font-medium">
                I'm taking on new work.
              </p>
            </Reveal>

            {/* Direct Email Link with Copy */}
            <Reveal variant="fade-up" delay={200}>
              <div>
                <button
                  onClick={handleCopyEmail}
                  className="text-xl sm:text-4xl md:text-5xl font-black text-white hover:text-[#0047FF] underline underline-offset-8 transition-colors cursor-pointer text-left break-all sm:break-normal"
                >
                  deepak.shaw.btech@gmail.com
                </button>
                {copiedEmail && (
                  <p className="font-mono text-xs text-[#FFE600] mt-2">
                    EMAIL COPIED TO CLIPBOARD
                  </p>
                )}
              </div>
            </Reveal>

            {/* Social Channels */}
            <Reveal variant="fade-up" delay={250}>
              <div className="flex flex-wrap items-center gap-6 pt-4 font-bold text-lg md:text-xl">
                <a
                  href="https://www.linkedin.com/in/deepak-shaw-btech"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#0047FF] transition-colors flex items-center gap-1"
                >
                  <span>LinkedIn</span>
                  <ExternalLink size={16} />
                </a>
                <a
                  href="https://github.com/diiipakkk-08"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#0047FF] transition-colors flex items-center gap-1"
                >
                  <span>GitHub</span>
                  <ExternalLink size={16} />
                </a>
                <a
                  href="https://www.instagram.com/diiipakkk._08/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#0047FF] transition-colors flex items-center gap-1"
                >
                  <span>Instagram</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </Reveal>
            <a
              href="/Deepak-Shaw-Resume.pdf"
              download
              className="inline-flex items-center rounded-full bg-[#FFE600] px-6 py-3 font-bold text-[#0b0b0c] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Download Resume (PDF)
            </a>
          </div>

          {/* Right space for avatar */}
          <div className="hidden md:block md:col-span-4 h-full" />
        </div>

        <div className="relative z-20 w-full">
          <div className="mx-auto max-w-7xl px-6 md:px-16 pb-5 font-mono text-xs text-neutral-400">
          <button
            onClick={() => scrollToSection('about')}
            className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            BACK TO TOP ↑
          </button>
          </div>
        </div>
      </section>

      {/* Interactive Guided Tour Avatar */}
      <InteractiveAvatar activeSection={activeSection} heroScrollProgress={heroScrollProgress} />

      {/* Custom Circle Cursor (fine-pointer devices only) */}
      <CustomCursor />
      <SoundToggle />
    </div>
  );
};

export default App;
