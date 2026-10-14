import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Reveal } from './components/Reveal';
import {
  ArrowDown,
  ArrowUp,
  ArrowRight,
  ExternalLink,
  Mail,
  Shield,
  BookOpen,
  ShoppingBag,
  Cpu,
  Layers,
  Terminal,
  Compass,
  Users,
  Award,
  Flame,
  Check,
} from 'lucide-react';

export const App: React.FC = () => {
  // activeSection tracks which section is currently on screen for the navbar
  const [activeSection, setActiveSection] = useState<string>('about');

  // copiedEmail tracks whether the email address was copied to clipboard
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  // Smoothly scroll to any section by its HTML ID
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // One-click copy for institutional email with temporary feedback
  const handleCopyEmail = () => {
    navigator.clipboard.writeText('deepak@bppimt.ac.in');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  // ScrollSpy: Automatically detects which section is visible as the user scrolls
  useEffect(() => {
    const sectionIds = ['about', 'vision', 'projects', 'skills', 'connect'];

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative w-full min-h-screen bg-white text-neutral-900 font-sans antialiased selection:bg-[#FFE600] selection:text-neutral-950">
      {/* ====================================================
          TOP NAVIGATION BAR (Transparent & Responsive)
          ==================================================== */}
      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

      {/* ====================================================
          SECTION 01: HERO / ABOUT (STUDIO PORTRAIT & HEADLINE)
          - snap-section: gentle snap so section fills the screen
          ==================================================== */}
      <section
        id="about"
        className="snap-section relative min-h-screen flex flex-col justify-between overflow-hidden pt-24 pb-12"
      >
        {/* Background Image: Deepak seated on chair (left aligned) */}
        <img
          src="/portrait.png"
          alt="Deepak Shaw"
          className="absolute inset-0 w-full h-full object-cover object-left md:object-center z-0 select-none pointer-events-none"
        />

        {/* Content Container: Completely transparent without opaque boxes */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-6 md:px-12 my-auto flex flex-col justify-center">
          <div className="w-full md:max-w-xl md:ml-auto space-y-6 bg-transparent p-0">
            {/* Role Badge with Gentle Downward Slide */}
            <Reveal variant="fade-down" delay={100}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono tracking-widest uppercase bg-neutral-950/10 border border-neutral-950/15 text-neutral-900 drop-shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>FULL STACK DEVELOPER // AI & SYSTEMS</span>
              </div>
            </Reveal>

            {/* Headline with Cinematic Blur-in Focus */}
            <Reveal variant="blur-in" delay={250} duration={850}>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-950 leading-[1.12] drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)]">
                Engineering with intent, leadership & sovereign intelligence.
              </h1>
            </Reveal>

            {/* Bio Description with Smooth Fade-up */}
            <Reveal variant="fade-up" delay={400}>
              <p className="text-sm sm:text-base md:text-lg text-neutral-800 leading-relaxed font-normal drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
                Hi, I'm <strong className="text-neutral-950 font-semibold">Deepak Shaw</strong>. Computer Science & Engineering undergraduate at BPPIMT (MAKAUT). Building scalable full-stack web platforms, offline-first security tools, and on-device AI architectures. Driven by constant learning, technical execution, and taking ownership.
              </p>
            </Reveal>

            {/* Call To Action Buttons with Subtle Zoom Entrance */}
            <Reveal variant="zoom-in" delay={550}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => scrollToSection('projects')}
                  className="flex items-center gap-2 px-6 py-3 rounded-full text-xs md:text-sm font-medium tracking-wide bg-neutral-950 text-white hover:bg-neutral-800 transition-all shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5"
                >
                  <span>VIEW PROJECTS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => scrollToSection('connect')}
                  className="flex items-center gap-2 px-6 py-3 rounded-full text-xs md:text-sm font-medium tracking-wide bg-[#FFE600] text-neutral-950 hover:bg-[#ebd300] transition-all font-semibold shadow-sm hover:shadow-md cursor-pointer transform hover:-translate-y-0.5"
                >
                  <span>CONNECT WITH ME</span>
                </button>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Scroll Indicator Prompt with Fade-up */}
        <Reveal variant="fade-up" delay={700} className="relative z-20 w-full flex flex-col items-center pt-8">
          <button
            onClick={() => scrollToSection('vision')}
            className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer group"
          >
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce group-hover:text-neutral-950 transition-colors" />
          </button>
        </Reveal>

        {/* Soft Organic White Transition Curve at Bottom */}
        <div className="absolute bottom-0 left-0 w-full z-10 pointer-events-none">
          <div className="h-20 md:h-32 w-full bg-gradient-to-t from-white via-white/80 to-transparent" />
          <svg
            className="w-full h-10 md:h-16 -mt-10 md:-mt-16 fill-white"
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
          >
            <path d="M0,96 C280,160 520,50 720,110 C920,170 1200,60 1440,120 L1440,220 L0,220 Z" />
          </svg>
        </div>
      </section>

      {/* ====================================================
          SECTION 02: VISION, LEADERSHIP & VALUES (YELLOW)
          ==================================================== */}
      <section
        id="vision"
        className="snap-section relative min-h-screen bg-[#FFE600] text-neutral-950 flex flex-col justify-center px-6 md:px-16 py-20 md:py-24"
      >
        <div className="max-w-6xl mx-auto w-full space-y-10">
          {/* Header Metadata with Slide-left */}
          <Reveal variant="slide-left" delay={100}>
            <div className="flex justify-between items-center text-xs tracking-widest text-neutral-800/80 font-mono uppercase">
              <span>SECTION 02 // 05</span>
              <span>LEADERSHIP & MINDSET</span>
            </div>
          </Reveal>

          {/* Central Manifesto */}
          <div className="space-y-4">
            <Reveal variant="fade-down" delay={200}>
              <span className="text-xs font-mono tracking-widest uppercase bg-black text-white px-3 py-1 rounded-full inline-block">
                CORE PHILOSOPHY
              </span>
            </Reveal>
            <Reveal variant="blur-in" delay={300} duration={850}>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-950 leading-tight">
                "I know what I do, and I lead where it matters."
              </h2>
            </Reveal>
          </div>

          {/* 4 Concrete Leadership & Experience Pillars (Staggered Zoom-in) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Pillar 1: Academic Roles */}
            <Reveal variant="zoom-in" delay={350}>
              <div className="h-full p-6 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2.5 transition-transform duration-300 hover:-translate-y-1">
                <div className="w-8 h-8 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-neutral-950">Academic Leadership</h3>
                <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed">
                  Serving as <strong>Class Representative (Section C)</strong> and <strong>Placement Cell Representative</strong> at BPPIMT, bridging student needs with hiring initiatives.
                </p>
              </div>
            </Reveal>

            {/* Pillar 2: Industry Collaboration */}
            <Reveal variant="zoom-in" delay={450}>
              <div className="h-full p-6 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2.5 transition-transform duration-300 hover:-translate-y-1">
                <div className="w-8 h-8 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Flame className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-neutral-950">Real Team Delivery</h3>
                <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed">
                  Full Stack Engineer with <strong>DDev Web Solutions</strong> and Growth Intern at <strong>Chronis</strong>, building collaborative user-facing web tools.
                </p>
              </div>
            </Reveal>

            {/* Pillar 3: Robotics & Hackathons */}
            <Reveal variant="zoom-in" delay={550}>
              <div className="h-full p-6 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2.5 transition-transform duration-300 hover:-translate-y-1">
                <div className="w-8 h-8 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-neutral-950">Hardware & Tech Fests</h3>
                <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed">
                  Hardware Track Co-Lead for <strong>Hexafall 2 (JIS University)</strong>, managing robotics arenas (sumo & soccer bots) and institutional relations.
                </p>
              </div>
            </Reveal>

            {/* Pillar 4: Military Discipline */}
            <Reveal variant="zoom-in" delay={650}>
              <div className="h-full p-6 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2.5 transition-transform duration-300 hover:-translate-y-1">
                <div className="w-8 h-8 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Shield className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-neutral-950">Discipline & Resilience</h3>
                <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed">
                  <strong>NCC 'A' Certificate</strong> with military training at Fort William. Former school Council President. Tactical problem solver engaged in Chess & Boxing.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Quick link to next section */}
          <Reveal variant="fade-up" delay={750} className="pt-2 flex justify-center">
            <button
              onClick={() => scrollToSection('projects')}
              className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-800 hover:text-neutral-950 transition-colors cursor-pointer group"
            >
              <span>PROCEED TO PROJECTS</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce group-hover:text-neutral-950" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* ====================================================
          SECTION 03: FLAGSHIP PROJECTS (DEEP SOLID BLACK)
          ==================================================== */}
      <section
        id="projects"
        className="snap-section relative min-h-screen bg-[#0a0a0a] text-white flex flex-col justify-center px-6 md:px-16 py-20 md:py-24"
      >
        <div className="max-w-6xl mx-auto w-full space-y-8">
          {/* Header Metadata with Slide-left */}
          <Reveal variant="slide-left" delay={100}>
            <div className="flex justify-between items-center text-xs tracking-widest text-neutral-400 font-mono uppercase">
              <span>SECTION 03 // 05</span>
              <span className="text-[#FFE600]">FLAGSHIP INITIATIVES</span>
            </div>
          </Reveal>

          {/* Section Title & Repository Link */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-4">
            <Reveal variant="fade-left" delay={200}>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
                Crafted Initiatives
              </h2>
              <p className="text-xs md:text-sm text-neutral-400 mt-1">
                Engineered systems addressing real-world privacy, campus commerce, and learning.
              </p>
            </Reveal>
            <Reveal variant="slide-right" delay={250}>
              <a
                href="https://github.com/diiipakkk-08"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-[#FFE600] hover:underline flex items-center gap-1.5"
              >
                <span>GITHUB REPOSITORIES</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </Reveal>
          </div>

          {/* 3 Main Projects (Staggered Fade-up) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Project 1: Kavach 2.0 */}
            <Reveal variant="fade-up" delay={300}>
              <div className="h-full p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-[#FFE600]/60 transition-all flex flex-col justify-between group transform hover:-translate-y-1">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-lg bg-[#FFE600]/10 text-[#FFE600] flex items-center justify-center">
                      <Shield className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                      CHROME EXTENSION
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-[#FFE600] transition-colors">
                    Kavach 2.0
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Zero-leak privacy and local security guardian. Real-time file drag-and-drop interception, binary EXIF GPS stripping, and local Ollama multimodal AI vision heuristics.
                  </p>
                </div>
                <div className="pt-4 mt-6 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>TypeScript // Local AI</span>
                  <a
                    href="https://github.com/diiipakkk-08/Kavach"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFE600] hover:underline flex items-center gap-1"
                  >
                    <span>SOURCE</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Project 2: Campus Marketplace */}
            <Reveal variant="fade-up" delay={450}>
              <div className="h-full p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-[#FFE600]/60 transition-all flex flex-col justify-between group transform hover:-translate-y-1">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300">
                      100+ USERS ACTIVE
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                    Campus Marketplace
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Hyperlocal peer-to-peer equipment exchange for BPPIMT college students. Features institutional email authentication via Clerk and direct WhatsApp seller connect with verified traction.
                  </p>
                </div>
                <div className="pt-4 mt-6 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>Clerk // Supabase DB</span>
                  <span className="text-emerald-400 font-semibold">Live in College</span>
                </div>
              </div>
            </Reveal>

            {/* Project 3: LearnOpia */}
            <Reveal variant="fade-up" delay={600}>
              <div className="h-full p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-[#FFE600]/60 transition-all flex flex-col justify-between group transform hover:-translate-y-1">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                      LMS PLATFORM
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">
                    LearnOpia
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Cross-platform Learning Management System engineered with React 19, fast reactive state, and native Capacitor Android sync for distraction-free student education.
                  </p>
                </div>
                <div className="pt-4 mt-6 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>React 19 // Android</span>
                  <span className="text-purple-400 font-semibold">Web & Mobile</span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Quick link to next section */}
          <Reveal variant="fade-up" delay={750} className="pt-2 flex justify-center">
            <button
              onClick={() => scrollToSection('skills')}
              className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <span>TECHNICAL CRAFT</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#FFE600]" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* ====================================================
          SECTION 04: SKILLS & TECHNICAL MASTERY (PURE WHITE)
          ==================================================== */}
      <section
        id="skills"
        className="snap-section relative min-h-screen bg-white text-neutral-950 flex flex-col justify-center px-6 md:px-16 py-20 md:py-24"
      >
        <div className="max-w-6xl mx-auto w-full space-y-8">
          {/* Header Metadata with Slide-left */}
          <Reveal variant="slide-left" delay={100}>
            <div className="flex justify-between items-center text-xs tracking-widest text-neutral-500 font-mono uppercase">
              <span>SECTION 04 // 05</span>
              <span>CAPABILITIES & STACK</span>
            </div>
          </Reveal>

          {/* Stack Overview */}
          <div className="space-y-2">
            <Reveal variant="fade-down" delay={200}>
              <span className="text-xs font-mono tracking-widest uppercase bg-neutral-100 text-neutral-800 px-3 py-1 rounded-full border border-neutral-200">
                DISCIPLINE & TOOLS
              </span>
            </Reveal>
            <Reveal variant="fade-left" delay={300}>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-neutral-950">
                Full-Stack Fluency With AI Integration
              </h2>
            </Reveal>
            <Reveal variant="fade-left" delay={400}>
              <p className="text-xs md:text-sm text-neutral-600 max-w-2xl">
                Combining modern frontend architectures, reliable server environments, and on-device machine intelligence.
              </p>
            </Reveal>
          </div>

          {/* 4 Clean Skill Blocks (Staggered Zoom-in) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Frontend */}
            <Reveal variant="zoom-in" delay={300}>
              <div className="h-full p-6 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Layers className="w-4 h-4 text-neutral-700" />
                  <span>FRONTEND</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1.5 font-mono">
                  <li>• React 19 & Next.js</li>
                  <li>• TypeScript & Modern JS</li>
                  <li>• Tailwind CSS & Responsive</li>
                  <li>• Semantic HTML5 & CSS3</li>
                  <li>• Reactive State Sync</li>
                </ul>
              </div>
            </Reveal>

            {/* Backend & Data */}
            <Reveal variant="zoom-in" delay={420}>
              <div className="h-full p-6 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Terminal className="w-4 h-4 text-neutral-700" />
                  <span>BACKEND & DATA</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1.5 font-mono">
                  <li>• Node.js & Express</li>
                  <li>• Supabase (PostgreSQL)</li>
                  <li>• RESTful APIs & Auth</li>
                  <li>• Clerk Authentication</li>
                  <li>• Python Scripts & Pillow</li>
                </ul>
              </div>
            </Reveal>

            {/* AI & Systems */}
            <Reveal variant="zoom-in" delay={540}>
              <div className="h-full p-6 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Cpu className="w-4 h-4 text-neutral-700" />
                  <span>AI & SYSTEMS</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1.5 font-mono">
                  <li>• Local Ollama Runtime</li>
                  <li>• Vision Models (Moondream)</li>
                  <li>• Text Heuristics (Gemma 2)</li>
                  <li>• Chrome Extension (MV3)</li>
                  <li>• EXIF Binary Parsing</li>
                </ul>
              </div>
            </Reveal>

            {/* Mobile & Tools */}
            <Reveal variant="zoom-in" delay={660}>
              <div className="h-full p-6 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-3 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Compass className="w-4 h-4 text-neutral-700" />
                  <span>MOBILE & TOOLS</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1.5 font-mono">
                  <li>• Capacitor (Android)</li>
                  <li>• Mobile State & Native Sync</li>
                  <li>• Git & GitHub Versioning</li>
                  <li>• freeCodeCamp Certified</li>
                  <li>• Continuous Upskilling</li>
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Alma Mater Tag */}
          <Reveal variant="fade-up" delay={750}>
            <div className="p-4 rounded-xl bg-neutral-100 border border-neutral-200/80 flex flex-wrap items-center justify-between text-xs font-mono text-neutral-600">
              <span>ALMA MATER: B.P. PODDAR INSTITUTE OF MANAGEMENT AND TECHNOLOGY (BPPIMT)</span>
              <span className="text-neutral-950 font-semibold">CSE CORE // KOLKATA</span>
            </div>
          </Reveal>

          {/* Link to connect */}
          <Reveal variant="fade-up" delay={850} className="pt-2 flex justify-center">
            <button
              onClick={() => scrollToSection('connect')}
              className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-500 hover:text-neutral-950 transition-colors cursor-pointer"
            >
              <span>CONNECT WITH DEEPAK</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* ====================================================
          SECTION 05: CONNECT & FOOTER (OBSIDIAN BLACK + YELLOW)
          ==================================================== */}
      <section
        id="connect"
        className="snap-section relative min-h-screen bg-[#0a0a0a] text-white flex flex-col justify-between px-6 md:px-16 py-20 md:py-24"
      >
        <div className="max-w-5xl mx-auto my-auto w-full space-y-10 text-center">
          {/* Header Metadata with Slide-left */}
          <Reveal variant="slide-left" delay={100}>
            <div className="flex justify-between items-center text-xs tracking-widest text-neutral-400 font-mono uppercase">
              <span>SECTION 05 // 05</span>
              <span className="text-[#FFE600]">LET'S CONNECT</span>
            </div>
          </Reveal>

          {/* Core Invitation */}
          <div className="space-y-4">
            <Reveal variant="fade-down" delay={200}>
              <span className="text-xs font-mono tracking-widest uppercase bg-[#FFE600] text-neutral-950 px-3.5 py-1.5 rounded-full font-bold inline-block shadow-md">
                OPEN FOR OPPORTUNITIES
              </span>
            </Reveal>
            <Reveal variant="blur-in" delay={300} duration={850}>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Let's build something enduring together.
              </h2>
            </Reveal>
            <Reveal variant="fade-up" delay={400}>
              <p className="text-xs sm:text-sm md:text-base text-neutral-400 max-w-xl mx-auto leading-relaxed">
                Whether you have an ambitious software project, an engineering role, or want to discuss technology and leadership — I'd love to connect.
              </p>
            </Reveal>
          </div>

          {/* ==========================================================
              RESPONSIVE SOCIAL MEDIA & DIRECT CHANNELS
              - Accurate Instagram link: https://www.instagram.com/diiipakkk._08/
              - Accurate Instagram handle: @diiipakkk._08
              ========================================================== */}
          
          {/* 1. Mobile Compact Icon Buttons (visible on phones only) */}
          <Reveal variant="zoom-in" delay={500} className="flex sm:hidden items-center justify-center gap-4 pt-2">
            {/* GitHub */}
            <a
              href="https://github.com/diiipakkk-08"
              target="_blank"
              rel="noopener noreferrer"
              className="w-13 h-13 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white hover:text-[#FFE600] hover:border-[#FFE600] transition-colors"
              aria-label="GitHub Profile"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>

            {/* LinkedIn */}
            <a
              href="https://www.linkedin.com/in/deepak-shaw-btech"
              target="_blank"
              rel="noopener noreferrer"
              className="w-13 h-13 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white hover:text-[#FFE600] hover:border-[#FFE600] transition-colors"
              aria-label="LinkedIn Profile"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
            </a>

            {/* Instagram: accurate link with dot & underscore: diiipakkk._08 */}
            <a
              href="https://www.instagram.com/diiipakkk._08/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-13 h-13 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white hover:text-[#FFE600] hover:border-[#FFE600] transition-colors"
              aria-label="Instagram Profile"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>

            {/* Email Copy */}
            <button
              onClick={handleCopyEmail}
              className="w-13 h-13 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white hover:text-[#FFE600] hover:border-[#FFE600] transition-colors cursor-pointer"
              aria-label="Copy Email Address"
            >
              {copiedEmail ? <Check className="w-5 h-5 text-emerald-400" /> : <Mail className="w-5 h-5" />}
            </button>
          </Reveal>

          {/* 2. Desktop & Tablet Spacious Cards (visible on sm screens and larger) */}
          <div className="hidden sm:grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-2">
            {/* GitHub */}
            <Reveal variant="zoom-in" delay={450}>
              <a
                href="https://github.com/diiipakkk-08"
                target="_blank"
                rel="noopener noreferrer"
                className="h-full p-5 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] hover:text-[#FFE600] transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer transform hover:-translate-y-1"
              >
                <span className="text-xs font-mono text-neutral-400 group-hover:text-[#FFE600]">GITHUB</span>
                <span className="text-sm font-bold text-white group-hover:text-[#FFE600]">@diiipakkk-08</span>
              </a>
            </Reveal>

            {/* LinkedIn */}
            <Reveal variant="zoom-in" delay={550}>
              <a
                href="https://www.linkedin.com/in/deepak-shaw-btech"
                target="_blank"
                rel="noopener noreferrer"
                className="h-full p-5 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] hover:text-[#FFE600] transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer transform hover:-translate-y-1"
              >
                <span className="text-xs font-mono text-neutral-400 group-hover:text-[#FFE600]">LINKEDIN</span>
                <span className="text-sm font-bold text-white group-hover:text-[#FFE600]">Deepak-Shaw-BTech</span>
              </a>
            </Reveal>

            {/* Instagram: accurate link & handle with dot & underscore: diiipakkk._08 */}
            <Reveal variant="zoom-in" delay={650}>
              <a
                href="https://www.instagram.com/diiipakkk._08/"
                target="_blank"
                rel="noopener noreferrer"
                className="h-full p-5 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] hover:text-[#FFE600] transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer transform hover:-translate-y-1"
              >
                <span className="text-xs font-mono text-neutral-400 group-hover:text-[#FFE600]">INSTAGRAM</span>
                <span className="text-sm font-bold text-white group-hover:text-[#FFE600]">@diiipakkk._08</span>
              </a>
            </Reveal>

            {/* Email Address with Copy Functionality */}
            <Reveal variant="zoom-in" delay={750}>
              <button
                onClick={handleCopyEmail}
                className="w-full h-full p-5 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer transform hover:-translate-y-1"
                title="Click to copy email address"
              >
                <span className="text-xs font-mono text-neutral-400 group-hover:text-[#FFE600]">EMAIL ADDRESS</span>
                <div className="flex items-center gap-1.5 text-sm font-bold text-white group-hover:text-[#FFE600]">
                  {copiedEmail ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400 text-xs">COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-3.5 h-3.5 text-neutral-400" />
                      <span className="text-xs">deepak@bppimt...</span>
                    </>
                  )}
                </div>
              </button>
            </Reveal>
          </div>
        </div>

        {/* Footer Bottom Bar & Scroll to Top */}
        <Reveal variant="fade-up" delay={850} className="w-full border-t border-neutral-900 pt-6 mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-neutral-500">
          <div>© 2026 DEEPAK SHAW — ALL RIGHTS RESERVED.</div>
          <button
            onClick={() => scrollToSection('about')}
            className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors cursor-pointer group"
          >
            <ArrowUp className="w-3.5 h-3.5 group-hover:text-[#FFE600] transition-colors" />
            <span>RETURN TO TOP</span>
          </button>
        </Reveal>
      </section>
    </div>
  );
};

export default App;
