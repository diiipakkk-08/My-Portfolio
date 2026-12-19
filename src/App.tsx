import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Reveal } from './components/Reveal';
import { InteractiveAvatar } from './components/InteractiveAvatar';
import { ProjectShowcaseSection } from './components/ProjectShowcaseSection';
import { AllWorkShowcase } from './components/AllWorkShowcase';
import { BlueprintGridBg } from './components/BlueprintGridBg';
import { ScrollWordReveal } from './components/ScrollWordReveal';
import { CustomCursor } from './components/CustomCursor';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { ExternalLink } from 'lucide-react';

const PROJECT_BUBBLES = {
  kavach: [
    { eyebrow: '01 · The Problem', text: 'Unknown sites and hidden file metadata silently compromise privacy every day.', highlight: 'silently compromise privacy' },
    { eyebrow: '02 · How I Solved It', text: 'Built a local-first extension that strips EXIF tags and flags risks before anything leaves your device.', highlight: 'local-first before anything' },
    { eyebrow: '03 · Tech Stack', text: 'Browser extension, client-side metadata parser, and local Ollama vision AI.', highlight: 'Ollama vision AI' },
    { eyebrow: '04 · The Impact', text: 'Installed in my own browser and used daily to keep every upload safe.', highlight: 'used daily safe' },
  ],
  campus: [
    { eyebrow: '01 · The Problem', text: 'Students struggled to sell old books, gear, and engineering essentials across campus.', highlight: 'old books engineering' },
    { eyebrow: '02 · How I Solved It', text: 'Built a verified student-only platform to list items, discover deals, and chat directly.', highlight: 'verified student-only chat' },
    { eyebrow: '03 · Tech Stack', text: 'React web app with institutional email auth and real-time peer-to-peer messaging.', highlight: 'React peer-to-peer messaging' },
    { eyebrow: '04 · The Impact', text: 'Adopted across my entire college campus — 100+ active students and 50+ trades.', highlight: 'entire college 100+ 50+' },
  ],
  learnopia: [
    { eyebrow: '01 · The Problem', text: 'Scattered study materials and constant distractions broke student focus across devices.', highlight: 'Scattered distractions focus' },
    { eyebrow: '02 · How I Solved It', text: 'Created a calm, distraction-free workspace that keeps coursework synced even offline.', highlight: 'calm synced offline' },
    { eyebrow: '03 · Tech Stack', text: 'React 19 + Capacitor for seamless web-to-native Android course syncing.', highlight: 'React Capacitor Android' },
    { eyebrow: '04 · The Impact', text: 'Used by my entire batch to stay focused and keep notes synced everywhere.', highlight: 'entire batch synced' },
  ],
};

export const App: React.FC = () => {
  useSmoothScroll(true);

  const [activeSection, setActiveSection] = useState<string>('about');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [introProgress, setIntroProgress] = useState(0);
  const introTrackRef = useRef<HTMLElement>(null);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('deepak@bppimt.ac.in');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      window.location.href = 'mailto:deepak@bppimt.ac.in';
    }
  };

  // Continuous Scroll Listener for Smooth Avatar Transitions & Section ScrollSpy
  useEffect(() => {
    const sectionIds = ['about', 'intro', 'kavach', 'campus', 'learnopia', 'all-work', 'connect'];

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const winH = window.innerHeight;

      // 1. Continuous Hero Scroll Progress (0 at top of page, 1 when section 2 reaches top)
      const hp = Math.min(Math.max(scrollY / winH, 0), 1);
      setHeroScrollProgress(hp);

      // 2. Pinned Intro Reveal Progress: strictly 0 until white #intro covers 100% of screen (rect.top <= 0)
      if (introTrackRef.current) {
        const rect = introTrackRef.current.getBoundingClientRect();
        const pinTrackHeight = Math.max(1, rect.height - winH);
        const ip = rect.top > 0 ? 0 : Math.min(Math.max(-rect.top / pinTrackHeight, 0), 1);
        setIntroProgress(ip);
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
    <div className="relative w-full overflow-x-clip bg-[#0b0b0c] font-sans antialiased selection:bg-[#FFE600] selection:text-black">
      {/* Dynamic Header */}
      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

      {/* =========================================================================
          SECTION 01: HERO LANDING (Electric Blue #0047FF)
          - Left: Massive Heading "I solve real-world problems."
          - Right: Large photo cutout waving hello
          ========================================================================= */}
      <section
        id="about"
        className="relative h-[100svh] max-h-[100svh] w-full bg-[#0047FF] text-white overflow-hidden flex items-start md:items-end px-6 md:px-16"
      >
        <BlueprintGridBg variant="dark" />
        <div className="relative z-10 w-full max-w-7xl mx-auto h-full flex flex-col justify-start md:grid md:grid-cols-12 md:items-end pt-28 md:pt-20 pb-16 md:pb-24">
          {/* Left Column: Massive Tagline */}
          <div className="w-full md:col-span-7 flex flex-col justify-end md:pr-8 z-10">
            <Reveal variant="blur-in" delay={150} duration={850}>
              <h1 className="text-5xl sm:text-6xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tight leading-[0.94] text-white uppercase break-words">
                I <span className="inline-block bg-[#FFE600] text-[#0b0b0c] px-2.5 py-0.5 rounded-lg">solve</span><br />
                real-world<br />
                problems.
              </h1>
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
      <section
        id="intro"
        ref={introTrackRef}
        className="relative overflow-x-clip w-full h-[185svh] md:h-[210svh] bg-white text-neutral-950"
      >
        <div className="sticky top-0 h-[100svh] w-full flex items-center px-6 pt-16 pb-60 md:px-16 md:py-0 overflow-hidden">
          <BlueprintGridBg variant="light" />
          <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left space reserved for the docked Avatar */}
            <div className="hidden md:block md:col-span-4 h-full" />

            {/* Right Text with Scroll Word Reveal driven strictly by pinned progress */}
            <div className="md:col-span-8 space-y-6">
              <ScrollWordReveal
                progress={introProgress}
                text="I build focused web architectures, offline-first security tools, and on-device AI. Engineering for real-world impact."
                className="text-[1.7rem] sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.16]"
              />
              <div
                className="transition-opacity duration-200"
                style={{ opacity: Math.min(1, Math.max(0, (introProgress - 0.6) / 0.3)) }}
              >
                <p className="text-base sm:text-lg md:text-xl text-neutral-500 font-medium leading-relaxed max-w-2xl pt-2">
                  Computer Science undergraduate at BPPIMT, Kolkata. Dedicated to software reliability, privacy by design, and shipping high-conviction products.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProjectShowcaseSection
        id="kavach"
        bgClass="bg-[#0D1E30]"
        textClass="text-white"
        eyebrow="PRIVACY · LOCAL AI"
        eyebrowClass="text-[#FFE600]"
        title="Kavach 2.0"
        href="https://github.com/diiipakkk-08/Kavach"
        buttonClass="bg-white text-neutral-950 hover:bg-[#FFE600]"
        mockupSrc="/projects/kavach.svg"
        mockupAlt="Kavach 2.0 Project Mockup"
        mockupFrameClass="border border-white/10 bg-neutral-950/60"
        side="right"
        accentColor="#0e6a9b"
        bubbles={PROJECT_BUBBLES.kavach}
      />

      <ProjectShowcaseSection
        id="campus"
        bgClass="bg-[#6C5CE7]"
        textClass="text-white"
        eyebrow="CAMPUS COMMERCE · ACTIVE"
        eyebrowClass="text-white/75"
        title="Campus Marketplace"
        href="https://github.com/diiipakkk-08"
        buttonClass="bg-white text-neutral-950 hover:bg-neutral-100"
        mockupSrc="/projects/campus.svg"
        mockupAlt="Campus Marketplace Mockup"
        mockupFrameClass="border border-white/20 bg-neutral-950/60"
        side="left"
        accentColor="#762ed2"
        bubbles={PROJECT_BUBBLES.campus}
      />

      <ProjectShowcaseSection
        id="learnopia"
        bgClass="bg-[#FFE600]"
        textClass="text-neutral-950"
        eyebrow="EDUCATION · ANDROID SYNC"
        eyebrowClass="text-neutral-700"
        title="LearnOpia"
        href="https://github.com/diiipakkk-08"
        buttonClass="bg-neutral-950 text-white hover:bg-neutral-800"
        mockupSrc="/projects/learnopia.svg"
        mockupAlt="LearnOpia Mockup"
        mockupFrameClass="border border-black/10 bg-white"
        side="right"
        accentColor="#90661f"
        bubbles={PROJECT_BUBBLES.learnopia}
      />
      {/* =========================================================================
          SECTION 06: ALL WORK GALLERY (Light Gray #F5F5F7)
          ========================================================================= */}
      <AllWorkShowcase
        projects={[
          {
            title: 'Kavach 2.0',
            year: '2026',
            tag: 'Privacy · Local AI',
            description: 'Inspect sensitive files before they leave your device.',
            href: 'https://github.com/diiipakkk-08/Kavach',
            image: '/projects/kavach.svg',
            imageAlt: 'Kavach',
          },
          {
            title: 'Campus Marketplace',
            year: '2025',
            tag: 'Campus commerce',
            description: 'A trusted student marketplace built for campus life.',
            href: 'https://github.com/diiipakkk-08',
            image: '/projects/campus.svg',
            imageAlt: 'Campus Marketplace',
          },
          {
            title: 'LearnOpia',
            year: '2025',
            tag: 'Education · Android sync',
            description: 'Focused coursework that stays in sync, even offline.',
            href: 'https://github.com/diiipakkk-08',
            image: '/projects/learnopia.svg',
            imageAlt: 'LearnOpia',
          },
        ]}
      />

      {/* =========================================================================
          SECTION 07: CONNECT (Obsidian Black #0B0B0C)
          - Left: "Got a project? I'm taking on new work." + Direct links
          - Right: Avatar space (avatar waves goodbye!)
          ========================================================================= */}
      <section
        id="connect"
        className="relative overflow-hidden min-h-screen w-full bg-[#0B0B0C] text-white flex flex-col justify-between px-6 md:px-16 pt-16 pb-72 md:py-0"
      >
        <BlueprintGridBg variant="dark" />
        <div className="relative z-10 w-full max-w-7xl mx-auto my-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Content */}
          <div className="md:col-span-8 space-y-8">
            <Reveal variant="fade-left" delay={100}>
              <h2 className="text-[2.35rem] sm:text-6xl md:text-8xl font-black tracking-tight leading-none text-white">
                Got a project?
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
                  className="text-2xl sm:text-4xl md:text-5xl font-black text-white hover:text-[#0047FF] underline underline-offset-8 transition-colors cursor-pointer text-left"
                >
                  deepak@bppimt.ac.in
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

        <footer className="relative z-10 w-full max-w-7xl mx-auto flex items-center justify-between pt-8 font-mono text-xs text-neutral-500">
          <button
            onClick={() => scrollToSection('about')}
            className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            BACK TO TOP ↑
          </button>
        </footer>
      </section>

      {/* Interactive Guided Tour Avatar */}
      <InteractiveAvatar activeSection={activeSection} heroScrollProgress={heroScrollProgress} />

      {/* Custom Circle Cursor (fine-pointer devices only) */}
      <CustomCursor />
    </div>
  );
};

export default App;
