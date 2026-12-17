import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Reveal } from './components/Reveal';
import { InteractiveAvatar } from './components/InteractiveAvatar';
import { ProjectShowcaseSection } from './components/ProjectShowcaseSection';
import { ScrollWordReveal } from './components/ScrollWordReveal';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { AsciiArt } from './components/ui/ascii-art';
import { ExternalLink, ArrowRight, Mail } from 'lucide-react';

const PROJECT_BUBBLES = {
  kavach: [
    { eyebrow: 'The Problem', text: 'Photos and files silently leak GPS coordinates and hidden metadata.', highlight: 'GPS metadata' },
    { eyebrow: 'Architecture', text: 'Strips EXIF location tags and inspects every file before it leaves your device.', highlight: 'EXIF before device' },
    { eyebrow: 'On-Device AI', text: 'Local Ollama vision checks catch sensitive leaks with zero cloud latency.', highlight: 'Ollama zero cloud' },
  ],
  campus: [
    { eyebrow: 'Hyperlocal Commerce', text: 'Built for university students to buy, sell, and trade safely within campus.', highlight: 'university students safely' },
    { eyebrow: 'Trust & Auth', text: 'Institutional email verification keeps every listing strictly student-only.', highlight: 'verification student-only' },
    { eyebrow: 'Real-Time Flow', text: 'Direct peer-to-peer chat lets buyers and sellers close deals in minutes.', highlight: 'peer-to-peer minutes' },
  ],
  learnopia: [
    { eyebrow: 'Focus Learning', text: 'Distraction-free LMS bringing focused coursework into one calm workspace.', highlight: 'Distraction-free calm' },
    { eyebrow: 'Cross-Platform Sync', text: 'React 19 + Capacitor delivers smooth native Android sync out of the box.', highlight: 'React Capacitor Android' },
    { eyebrow: 'Offline Ready', text: 'Designed for continuous study sessions even on spotty campus connections.', highlight: 'continuous offline' },
  ],
};

export const App: React.FC = () => {
  useSmoothScroll(true);

  const [activeSection, setActiveSection] = useState<string>('about');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1280);
  const [introProgress, setIntroProgress] = useState(0);
  const introTrackRef = useRef<HTMLDivElement>(null);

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

  // Continuous Scroll Listener for Smooth Avatar Transitions & Pinned Intro Reveal
  useEffect(() => {
    const sectionIds = ['about', 'intro', 'kavach', 'campus', 'learnopia', 'all-work', 'connect'];

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const winH = window.innerHeight;

      // 1. Continuous Hero Scroll Progress (0 at top of page, 1 when section 2 reaches top)
      const hp = Math.min(Math.max(scrollY / winH, 0), 1);
      setHeroScrollProgress(hp);

      // 2. Section 2 Pinned Track Progress (0 to 1 while pinned)
      if (introTrackRef.current) {
        const rect = introTrackRef.current.getBoundingClientRect();
        const pinTrackHeight = rect.height - winH;
        if (pinTrackHeight > 0) {
          // When top reaches 0, section is pinned; progress increases until bottom releases
          const ip = Math.min(Math.max(-rect.top / pinTrackHeight, 0), 1);
          setIntroProgress(ip);
        }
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

  useEffect(() => {
    const updateViewportWidth = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', updateViewportWidth, { passive: true });
    return () => window.removeEventListener('resize', updateViewportWidth);
  }, []);

  return (
    <div className="relative w-full font-sans antialiased selection:bg-[#FFE600] selection:text-black">
      {/* Dynamic Header */}
      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

      {/* =========================================================================
          SECTION 01: HERO LANDING (Electric Blue #0047FF)
          - Left: Massive Heading "I solve real-world problems."
          - Right: Large Lego Avatar (62vh) waving hello!
          ========================================================================= */}
      <section
        id="about"
        className="relative min-h-screen w-full bg-[#0047FF] text-white flex items-center overflow-hidden pt-20 px-6 md:px-16"
      >
        <div className="pointer-events-none absolute bottom-0 right-0 z-[1] w-[min(44vw,240px)] opacity-70 md:bottom-auto md:right-[1vw] md:top-1/2 md:w-[min(46vw,640px)] md:-translate-y-1/2 md:opacity-100" aria-hidden="true">
          <AsciiArt
            src="/avatar-ascii-source.png"
            resolution={viewportWidth < 768 ? 48 : 100}
            charset="dense"
            color="#FFDE3D"
            backgroundColor="transparent"
            inverted
            animationStyle="fade"
            animationDuration={1.5}
            animateOnView={false}
            className="aspect-square w-full"
          />
        </div>
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 items-center min-h-[calc(100vh-5rem)]">
          {/* Left Column (50%): Massive Tagline */}
          <div className="w-full flex flex-col justify-center py-12 md:pr-8 z-10">
            <Reveal variant="blur-in" delay={150} duration={850}>
              <h1 className="text-5xl sm:text-7xl md:text-6xl lg:text-7xl xl:text-8xl 2xl:text-9xl font-black tracking-tight leading-[0.92] text-white uppercase break-words">
                I solve<br />
                real-world<br />
                problems.
              </h1>
            </Reveal>
          </div>

          {/* Right Column (50%): Reserved for the large Avatar */}
          <div className="hidden md:block w-full h-full" />
        </div>
      </section>

      {/* =========================================================================
          SECTION 02: INTRO STATEMENT (Clean White #FFFFFF)
          - Pinned Scrollytelling Track (h-[220vh] with sticky top-0 h-screen)
          - First: Second section completely fills screen & Avatar docks on the left
          - Then: As you scroll, text lights up word by word (Dull -> Contrast Black)
          - Once complete, continuing scroll brings Kavach 2.0 into view
          ========================================================================= */}
      <section
        id="intro"
        ref={introTrackRef}
        className="relative w-full h-[220vh] bg-white text-neutral-950"
      >
        <div className="sticky top-0 h-screen w-full flex items-center px-6 md:px-16 overflow-hidden">
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left space reserved for the docked Avatar */}
            <div className="hidden md:block md:col-span-4 h-full" />

            {/* Right Text with Scroll Word Reveal driven by pinned progress */}
            <div className="md:col-span-8 space-y-6">
              <ScrollWordReveal
                progress={introProgress}
                text="I build focused web architectures, offline-first security tools, and on-device AI. Engineering for real-world impact."
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]"
              />
              <div
                className="transition-opacity duration-300"
                style={{ opacity: Math.max(0, (introProgress - 0.65) / 0.35) }}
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
          - 3-Column Card Grid with Visual Previews & Metadata
          - Bottom-left: Circular Avatar Badge
          ========================================================================= */}
      <section
        id="all-work"
        className="relative min-h-[140svh] w-full bg-[#F5F5F7] text-neutral-950 flex flex-col justify-center px-6 md:px-16 py-28"
      >
        <div className="w-full max-w-7xl mx-auto space-y-12">
          <div className="flex items-baseline justify-between border-b border-neutral-300 pb-6">
            <Reveal variant="fade-left" delay={100}>
              <h2 className="text-4xl sm:text-6xl font-black tracking-tight text-neutral-950">
                All work
              </h2>
            </Reveal>
            <span className="font-mono text-xs text-neutral-500 uppercase tracking-widest">
              3 featured projects
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Kavach Card */}
            <Reveal variant="fade-up" delay={200}>
              <a
                href="https://github.com/diiipakkk-08/Kavach"
                target="_blank"
                rel="noopener noreferrer"
                className="group block space-y-3"
              >
                <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-white aspect-[16/10] shadow-sm group-hover:shadow-md transition-shadow">
                  <img
                    src="/projects/kavach.svg"
                    alt="Kavach"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <h3 className="font-bold text-lg text-neutral-950 group-hover:underline">
                    Kavach 2.0
                  </h3>
                  <span className="font-mono text-xs text-neutral-500">2026</span>
                </div>
              </a>
            </Reveal>

            {/* Campus Marketplace Card */}
            <Reveal variant="fade-up" delay={300}>
              <a
                href="https://github.com/diiipakkk-08"
                target="_blank"
                rel="noopener noreferrer"
                className="group block space-y-3"
              >
                <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-white aspect-[16/10] shadow-sm group-hover:shadow-md transition-shadow">
                  <img
                    src="/projects/campus.svg"
                    alt="Campus Marketplace"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <h3 className="font-bold text-lg text-neutral-950 group-hover:underline">
                    Campus Marketplace
                  </h3>
                  <span className="font-mono text-xs text-neutral-500">2025</span>
                </div>
              </a>
            </Reveal>

            {/* LearnOpia Card */}
            <Reveal variant="fade-up" delay={400}>
              <a
                href="https://github.com/diiipakkk-08"
                target="_blank"
                rel="noopener noreferrer"
                className="group block space-y-3"
              >
                <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-white aspect-[16/10] shadow-sm group-hover:shadow-md transition-shadow">
                  <img
                    src="/projects/learnopia.svg"
                    alt="LearnOpia"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <h3 className="font-bold text-lg text-neutral-950 group-hover:underline">
                    LearnOpia
                  </h3>
                  <span className="font-mono text-xs text-neutral-500">2025</span>
                </div>
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 07: CONNECT (Obsidian Black #0B0B0C)
          - Left: "Got a project? I'm taking on new work." + Direct links
          - Right: Avatar space (avatar waves goodbye!)
          ========================================================================= */}
      <section
        id="connect"
        className="relative min-h-screen w-full bg-[#0B0B0C] text-white flex flex-col justify-between px-6 md:px-16 py-24"
      >
        <div className="w-full max-w-7xl mx-auto my-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Content */}
          <div className="md:col-span-8 space-y-8">
            <Reveal variant="fade-left" delay={100}>
              <h2 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight leading-none text-white">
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
          </div>

          {/* Right space for avatar */}
          <div className="hidden md:block md:col-span-4 h-full" />
        </div>

        <footer className="w-full max-w-7xl mx-auto flex items-center justify-between border-t border-neutral-800 pt-8 font-mono text-xs text-neutral-500">
          <div>© 2026 DEEPAK SHAW</div>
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
    </div>
  );
};

export default App;
