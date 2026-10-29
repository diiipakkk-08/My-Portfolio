import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Reveal } from './components/Reveal';
import { InteractiveAvatar } from './components/InteractiveAvatar';
import { ScrollWordReveal } from './components/ScrollWordReveal';
import { ExternalLink, ArrowRight, Mail } from 'lucide-react';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('about');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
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
        className="snap-section relative min-h-screen w-full bg-[#0047FF] text-white flex items-center overflow-hidden pt-20 px-6 md:px-16"
      >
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

      {/* =========================================================================
          SECTION 03: PROJECT 1 - KAVACH 2.0 (Deep Navy #0D1E30)
          - Left (70%): Project Title, Button & Mockup Image
          - Right (30%): Avatar docked + Floating Thought Bubbles sliding upwards
          ========================================================================= */}
      <section
        id="kavach"
        className="snap-section relative min-h-screen w-full bg-[#0D1E30] text-white flex items-center px-6 md:px-16 py-24"
      >
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Project Showcase (70%) */}
          <div className="md:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <Reveal variant="fade-left" delay={100}>
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-[#FFE600]">
                    PRIVACY · LOCAL AI
                  </span>
                  <h3 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight">
                    Kavach 2.0
                  </h3>
                </div>
              </Reveal>
              <Reveal variant="fade-right" delay={150}>
                <a
                  href="https://github.com/diiipakkk-08/Kavach"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-neutral-950 font-bold text-xs tracking-wider uppercase hover:bg-[#FFE600] transition-colors shadow-lg"
                >
                  <span>View Project</span>
                  <ArrowRight size={14} />
                </a>
              </Reveal>
            </div>

            {/* Visual Mockup Preview */}
            <Reveal variant="blur-in" delay={250}>
              <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-neutral-950/60 aspect-[16/10]">
                <img
                  src="/projects/kavach.svg"
                  alt="Kavach 2.0 Project Mockup"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>
          </div>

          {/* Right space: Thought Bubbles sliding upwards above docked Avatar (30%) */}
          <div className="md:col-span-4 flex flex-col justify-end space-y-3 pb-32 pl-4 z-20">
            <Reveal variant="fade-up" delay={200}>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 shadow-xl text-left max-w-sm">
                <span className="text-[10px] font-mono tracking-widest text-[#FFE600] uppercase block mb-1">Architecture</span>
                <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                  Strips GPS location metadata and inspects files before they leave your device.
                </p>
              </div>
            </Reveal>
            <Reveal variant="fade-up" delay={350}>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 shadow-xl text-left max-w-sm">
                <span className="text-[10px] font-mono tracking-widest text-[#FFE600] uppercase block mb-1">On-Device AI</span>
                <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                  Local Ollama vision checks prevent accidental sensitive data leaks with zero cloud latency.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 04: PROJECT 2 - CAMPUS MARKETPLACE (Modern Purple #6C5CE7)
          - Left (30%): Avatar docked + Floating Thought Bubbles sliding upwards
          - Right (70%): Project Title, Button & Mockup Image
          ========================================================================= */}
      <section
        id="campus"
        className="snap-section relative min-h-screen w-full bg-[#6C5CE7] text-white flex items-center px-6 md:px-16 py-24"
      >
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left space: Thought Bubbles sliding upwards above docked Avatar (30%) */}
          <div className="md:col-span-4 flex flex-col justify-end space-y-3 pb-32 pr-4 z-20 order-2 md:order-1">
            <Reveal variant="fade-up" delay={200}>
              <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-xl text-left max-w-sm">
                <span className="text-[10px] font-mono tracking-widest text-white/80 uppercase block mb-1">Hyperlocal Commerce</span>
                <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                  Built specifically for university students to buy, sell, and trade safely within campus.
                </p>
              </div>
            </Reveal>
            <Reveal variant="fade-up" delay={350}>
              <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-xl text-left max-w-sm">
                <span className="text-[10px] font-mono tracking-widest text-white/80 uppercase block mb-1">Trust & Auth</span>
                <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                  Institutional email verification + direct peer-to-peer real-time communication.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right Project Showcase (70%) */}
          <div className="md:col-span-8 space-y-6 order-1 md:order-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <Reveal variant="fade-left" delay={100}>
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-white/70">
                    CAMPUS COMMERCE · ACTIVE
                  </span>
                  <h3 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight">
                    Campus Marketplace
                  </h3>
                </div>
              </Reveal>
              <Reveal variant="fade-right" delay={150}>
                <a
                  href="https://github.com/diiipakkk-08"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-neutral-950 font-bold text-xs tracking-wider uppercase hover:bg-neutral-100 transition-colors shadow-lg"
                >
                  <span>View Project</span>
                  <ArrowRight size={14} />
                </a>
              </Reveal>
            </div>

            {/* Visual Mockup Preview */}
            <Reveal variant="blur-in" delay={250}>
              <div className="rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-neutral-950/60 aspect-[16/10]">
                <img
                  src="/projects/campus.svg"
                  alt="Campus Marketplace Mockup"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 05: PROJECT 3 - LEARNOPIA (Bold Yellow #FFE600)
          - Left (70%): Project Title, Button & Mockup Image
          - Right (30%): Avatar docked + Floating Thought Bubbles sliding upwards
          ========================================================================= */}
      <section
        id="learnopia"
        className="snap-section relative min-h-screen w-full bg-[#FFE600] text-neutral-950 flex items-center px-6 md:px-16 py-24"
      >
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Project Showcase (70%) */}
          <div className="md:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <Reveal variant="fade-left" delay={100}>
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-neutral-700">
                    EDUCATION · ANDROID SYNC
                  </span>
                  <h3 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-neutral-950">
                    LearnOpia
                  </h3>
                </div>
              </Reveal>
              <Reveal variant="fade-right" delay={150}>
                <a
                  href="https://github.com/diiipakkk-08"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 text-white font-bold text-xs tracking-wider uppercase hover:bg-neutral-800 transition-colors shadow-lg"
                >
                  <span>View Project</span>
                  <ArrowRight size={14} />
                </a>
              </Reveal>
            </div>

            {/* Visual Mockup Preview */}
            <Reveal variant="blur-in" delay={250}>
              <div className="rounded-2xl overflow-hidden border border-black/10 shadow-2xl bg-white aspect-[16/10]">
                <img
                  src="/projects/learnopia.svg"
                  alt="LearnOpia Mockup"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>
          </div>

          {/* Right space: Thought Bubbles sliding upwards above docked Avatar (30%) */}
          <div className="md:col-span-4 flex flex-col justify-end space-y-3 pb-32 pl-4 z-20">
            <Reveal variant="fade-up" delay={200}>
              <div className="bg-black/10 backdrop-blur-md border border-black/15 rounded-2xl p-4 shadow-xl text-left max-w-sm">
                <span className="text-[10px] font-mono tracking-widest text-neutral-800 uppercase block mb-1">Focus Learning</span>
                <p className="text-xs sm:text-sm font-semibold text-neutral-950 leading-snug">
                  Distraction-free learning management bringing focused coursework into one platform.
                </p>
              </div>
            </Reveal>
            <Reveal variant="fade-up" delay={350}>
              <div className="bg-black/10 backdrop-blur-md border border-black/15 rounded-2xl p-4 shadow-xl text-left max-w-sm">
                <span className="text-[10px] font-mono tracking-widest text-neutral-800 uppercase block mb-1">Cross-Platform Sync</span>
                <p className="text-xs sm:text-sm font-semibold text-neutral-950 leading-snug">
                  Native Android sync with React 19 + Capacitor for continuous offline learning.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 06: ALL WORK GALLERY (Light Gray #F5F5F7)
          - 3-Column Card Grid with Visual Previews & Metadata
          - Bottom-left: Circular Avatar Badge
          ========================================================================= */}
      <section
        id="all-work"
        className="snap-section relative min-h-screen w-full bg-[#F5F5F7] text-neutral-950 flex flex-col justify-center px-6 md:px-16 py-24"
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
        className="snap-section relative min-h-screen w-full bg-[#0B0B0C] text-white flex flex-col justify-between px-6 md:px-16 py-24"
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
