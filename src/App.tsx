import React, { useRef, useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Sync active slide index on scroll
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollPos = container.scrollTop;
      const height = container.clientHeight;
      setActiveSlide(Math.round(scrollPos / height));
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSlide = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    container.scrollTo({
      top: index * container.clientHeight,
      behavior: 'smooth',
    });
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('deepak@bppimt.ac.in');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-white text-neutral-900 font-sans">
      {/* 100% Transparent Adaptive Navigation Bar */}
      <Navbar activeSlide={activeSlide} onNavigate={scrollToSlide} />

      {/* Slide Container (PPT-like Scroll Snap for all 5 sections) */}
      <main ref={containerRef} className="slides-container">
        {/* ====================================================
            SLIDE 01: CINEMATIC STUDIO PORTRAIT & HERO (WHITE)
            ==================================================== */}
        <section
          id="slide-1"
          className="slide-section relative flex flex-col justify-between overflow-hidden"
        >
          {/* Background Live Video: Deepak on chair on the left */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover object-left md:object-center z-0"
            src="/hero-video.mp4"
          />

          {/* Right-aligned Content over the vast white studio space */}
          <div className="relative z-20 w-full max-w-7xl mx-auto px-6 md:px-12 pt-28 md:pt-36 flex flex-col justify-center my-auto">
            <div className="w-full md:max-w-xl md:ml-auto space-y-6 bg-white/70 md:bg-transparent backdrop-blur-md md:backdrop-blur-none p-6 md:p-0 rounded-2xl md:rounded-none">
              {/* Role badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono tracking-widest uppercase bg-neutral-950/5 border border-neutral-950/10 text-neutral-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>FULL STACK DEVELOPER // AI & SYSTEMS</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-950 leading-[1.12]">
                Engineering with intent, leadership & sovereign intelligence.
              </h1>

              {/* Bio */}
              <p className="text-sm sm:text-base md:text-lg text-neutral-700 leading-relaxed font-normal">
                Hi, I'm <strong className="text-neutral-950 font-semibold">Deepak Shaw</strong>. Computer Science & Engineering undergraduate at BPPIMT (MAKAUT). Building scalable full-stack web platforms, offline-first privacy tools, and on-device AI architectures. Driven by constant learning, technical execution, and taking ownership.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => scrollToSlide(2)}
                  className="flex items-center gap-2 px-6 py-3 rounded-full text-xs md:text-sm font-medium tracking-wide bg-neutral-950 text-white hover:bg-neutral-800 transition-all shadow-md hover:shadow-lg cursor-pointer"
                >
                  <span>VIEW PROJECTS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => scrollToSlide(4)}
                  className="flex items-center gap-2 px-6 py-3 rounded-full text-xs md:text-sm font-medium tracking-wide bg-[#FFE600] text-neutral-950 hover:bg-[#ebd300] transition-all font-semibold shadow-sm hover:shadow-md cursor-pointer"
                >
                  <span>CONNECT WITH ME</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Curve Transition & Scroll Prompt */}
          <div className="relative z-20 w-full flex flex-col items-center pb-8 pt-4">
            <button
              onClick={() => scrollToSlide(1)}
              className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer group"
            >
              <span>SCROLL TO EXPLORE</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce group-hover:text-neutral-950 transition-colors" />
            </button>
          </div>

          {/* Soft White Curve Transition */}
          <div className="absolute bottom-0 left-0 w-full z-10 pointer-events-none">
            <div className="h-24 md:h-36 w-full bg-gradient-to-t from-white via-white/80 to-transparent" />
            <svg
              className="w-full h-12 md:h-20 -mt-12 md:-mt-20 fill-white"
              viewBox="0 0 1440 220"
              preserveAspectRatio="none"
            >
              <path d="M0,96 C280,160 520,50 720,110 C920,170 1200,60 1440,120 L1440,220 L0,220 Z" />
            </svg>
          </div>
        </section>

        {/* ====================================================
            SLIDE 02: LEADERSHIP, DISCIPLINE & VALUES (YELLOW)
            ==================================================== */}
        <section
          id="slide-2"
          className="slide-section bg-[#FFE600] text-neutral-950 flex flex-col justify-between px-6 md:px-16 pt-24 pb-8"
        >
          {/* Header metadata */}
          <div className="w-full flex justify-between items-center text-xs tracking-widest text-neutral-800/80 font-mono uppercase">
            <span>SLIDE 02 / 05</span>
            <span>LEADERSHIP & TRACK RECORD</span>
          </div>

          {/* Central Manifesto */}
          <div className="max-w-5xl mx-auto my-auto space-y-6 text-center md:text-left">
            <div className="space-y-2">
              <span className="text-xs font-mono tracking-widest uppercase bg-black text-white px-3 py-1 rounded-full inline-block">
                LEADERSHIP & MINDSET
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight text-neutral-950 leading-tight">
                "I know what I do, and I lead where it matters."
              </h2>
            </div>

            {/* 4 Concrete Leadership & Experience Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2 text-left">
              {/* Pillar 1: Institutional Roles */}
              <div className="p-5 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Users className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-bold text-sm text-neutral-950">Academic Leadership</h3>
                <p className="text-xs text-neutral-800 leading-relaxed">
                  Serving as <strong>Class Representative (Section C)</strong> and <strong>Placement Cell Representative</strong> at BPPIMT, bridging student needs with industry hiring.
                </p>
              </div>

              {/* Pillar 2: Industry Collaboration */}
              <div className="p-5 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Flame className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-bold text-sm text-neutral-950">Real Team Delivery</h3>
                <p className="text-xs text-neutral-800 leading-relaxed">
                  Experience as Full Stack Engineer with <strong>DDev Web Solutions</strong> and Growth Intern at <strong>Chronis</strong>, delivering scalable user-facing web solutions.
                </p>
              </div>

              {/* Pillar 3: Robotics & Hackathons */}
              <div className="p-5 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Award className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-bold text-sm text-neutral-950">Hardware & Tech Fests</h3>
                <p className="text-xs text-neutral-800 leading-relaxed">
                  Hardware Track Co-Lead for <strong>Hexafall 2 (JIS University)</strong>, coordinating multi-team robotics arenas (sumo & soccer bots) and partner relations.
                </p>
              </div>

              {/* Pillar 4: Military Discipline */}
              <div className="p-5 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-900/10 space-y-2">
                <div className="w-7 h-7 rounded-lg bg-neutral-950 text-[#FFE600] flex items-center justify-center font-bold text-xs">
                  <Shield className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-bold text-sm text-neutral-950">Discipline & Resilience</h3>
                <p className="text-xs text-neutral-800 leading-relaxed">
                  <strong>NCC 'A' Certificate</strong> with military training at Fort William. Former school Council President. Tactical thinker engaged in competitive Chess & Boxing.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation to next slide */}
          <div className="w-full flex justify-center">
            <button
              onClick={() => scrollToSlide(2)}
              className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-800 hover:text-neutral-950 transition-colors cursor-pointer"
            >
              <span>PROCEED TO PROJECTS</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </button>
          </div>
        </section>

        {/* ====================================================
            SLIDE 03: FLAGSHIP PROJECTS (DEEP SOLID BLACK)
            ==================================================== */}
        <section
          id="slide-3"
          className="slide-section bg-[#0a0a0a] text-white flex flex-col justify-between px-6 md:px-16 pt-24 pb-8"
        >
          {/* Header metadata */}
          <div className="w-full flex justify-between items-center text-xs tracking-widest text-neutral-400 font-mono uppercase">
            <span>SLIDE 03 / 05</span>
            <span className="text-[#FFE600]">FLAGSHIP INITIATIVES</span>
          </div>

          {/* Projects Grid */}
          <div className="max-w-6xl mx-auto my-auto w-full space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-3">
              <div>
                <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white">
                  Crafted Initiatives
                </h2>
                <p className="text-xs md:text-sm text-neutral-400 mt-1">
                  Engineered systems addressing real-world privacy, campus commerce, and learning.
                </p>
              </div>
              <a
                href="https://github.com/diiipakkk-08"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-[#FFE600] hover:underline flex items-center gap-1.5"
              >
                <span>ALL REPOSITORIES</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
              {/* Project 1: Kavach 2.0 */}
              <div className="p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-[#FFE600]/60 transition-all flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-lg bg-[#FFE600]/10 text-[#FFE600] flex items-center justify-center">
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
                <div className="pt-4 mt-4 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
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

              {/* Project 2: Campus Marketplace */}
              <div className="p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-[#FFE600]/60 transition-all flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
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
                <div className="pt-4 mt-4 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>Clerk // Supabase DB</span>
                  <span className="text-emerald-400 font-semibold">Live in College</span>
                </div>
              </div>

              {/* Project 3: LearnOpia */}
              <div className="p-6 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-[#FFE600]/60 transition-all flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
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
                <div className="pt-4 mt-4 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>React 19 // Android</span>
                  <span className="text-purple-400 font-semibold">Web & Mobile</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation to next slide */}
          <div className="w-full flex justify-center">
            <button
              onClick={() => scrollToSlide(3)}
              className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <span>TECHNICAL CRAFT</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#FFE600]" />
            </button>
          </div>
        </section>

        {/* ====================================================
            SLIDE 04: SKILLS & TECHNICAL MASTERY (PURE WHITE)
            ==================================================== */}
        <section
          id="slide-4"
          className="slide-section bg-white text-neutral-950 flex flex-col justify-between px-6 md:px-16 pt-24 pb-8"
        >
          {/* Header metadata */}
          <div className="w-full flex justify-between items-center text-xs tracking-widest text-neutral-500 font-mono uppercase">
            <span>SLIDE 04 / 05</span>
            <span>CAPABILITIES & STACK</span>
          </div>

          {/* Stack Overview */}
          <div className="max-w-5xl mx-auto my-auto w-full space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-mono tracking-widest uppercase bg-neutral-100 text-neutral-800 px-3 py-1 rounded-full border border-neutral-200">
                DISCIPLINE & TOOLS
              </span>
              <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-neutral-950">
                Full-Stack Fluency With AI Integration
              </h2>
              <p className="text-xs md:text-sm text-neutral-600 max-w-2xl">
                Combining modern frontend architectures, reliable server environments, and on-device machine intelligence.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              {/* Box 1 */}
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-2">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Layers className="w-4 h-4 text-neutral-700" />
                  <span>FRONTEND</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1 font-mono">
                  <li>• React 19 / Next.js</li>
                  <li>• TypeScript & ESM</li>
                  <li>• Tailwind CSS</li>
                  <li>• Semantic HTML5</li>
                  <li>• Reactive State Sync</li>
                </ul>
              </div>

              {/* Box 2 */}
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-2">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Terminal className="w-4 h-4 text-neutral-700" />
                  <span>BACKEND & DATA</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1 font-mono">
                  <li>• Node.js & Express</li>
                  <li>• Supabase (PostgreSQL)</li>
                  <li>• REST APIs & Endpoints</li>
                  <li>• Clerk Authentication</li>
                  <li>• Python Scripts & Pillow</li>
                </ul>
              </div>

              {/* Box 3 */}
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-2">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Cpu className="w-4 h-4 text-neutral-700" />
                  <span>AI & SYSTEMS</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1 font-mono">
                  <li>• Local Ollama Runtime</li>
                  <li>• Vision Models (Moondream)</li>
                  <li>• Text Heuristics (Gemma 2)</li>
                  <li>• Chrome Extension (MV3)</li>
                  <li>• EXIF Binary Parsing</li>
                </ul>
              </div>

              {/* Box 4 */}
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-2">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-sm">
                  <Compass className="w-4 h-4 text-neutral-700" />
                  <span>EXPANSION & APP</span>
                </div>
                <ul className="text-xs text-neutral-600 space-y-1 font-mono">
                  <li>• Capacitor (Android)</li>
                  <li>• Mobile State & Bridge</li>
                  <li>• Git & GitHub Versioning</li>
                  <li>• freeCodeCamp Certified</li>
                  <li>• Continuous Upskilling</li>
                </ul>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-200/80 flex flex-wrap items-center justify-between text-xs font-mono text-neutral-600">
              <span>ALMA MATER: B.P. PODDAR INSTITUTE OF MANAGEMENT AND TECHNOLOGY (BPPIMT)</span>
              <span className="text-neutral-950 font-semibold">CSE CORE // KOLKATA</span>
            </div>
          </div>

          {/* Navigation to next slide */}
          <div className="w-full flex justify-center">
            <button
              onClick={() => scrollToSlide(4)}
              className="flex items-center gap-2 text-xs font-mono tracking-widest text-neutral-500 hover:text-neutral-950 transition-colors cursor-pointer"
            >
              <span>CONNECT WITH DEEPAK</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </button>
          </div>
        </section>

        {/* ====================================================
            SLIDE 05: CONNECT & FOOTER (OBSIDIAN BLACK + YELLOW)
            ==================================================== */}
        <section
          id="slide-5"
          className="slide-section bg-[#0a0a0a] text-white flex flex-col justify-between px-6 md:px-16 pt-24 pb-8"
        >
          {/* Header metadata */}
          <div className="w-full flex justify-between items-center text-xs tracking-widest text-neutral-400 font-mono uppercase">
            <span>SLIDE 05 / 05</span>
            <span className="text-[#FFE600]">LET'S CONNECT</span>
          </div>

          {/* Connect Body */}
          <div className="max-w-4xl mx-auto my-auto w-full space-y-6 text-center">
            <div className="space-y-3">
              <span className="text-xs font-mono tracking-widest uppercase bg-[#FFE600] text-neutral-950 px-3.5 py-1 rounded-full font-bold inline-block shadow-md">
                OPEN FOR OPPORTUNITIES
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Let's build something enduring together.
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-neutral-400 max-w-xl mx-auto leading-relaxed">
                Whether you have an ambitious software project, an engineering role, or want to discuss technology and leadership — I'd love to connect.
              </p>
            </div>

            {/* Social & Contact Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto pt-1">
              {/* GitHub */}
              <a
                href="https://github.com/diiipakkk-08"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] hover:text-[#FFE600] transition-all flex flex-col items-center justify-center gap-1.5 group cursor-pointer"
              >
                <span className="text-xs font-mono text-neutral-400 group-hover:text-[#FFE600]">GITHUB</span>
                <span className="text-sm font-bold text-white group-hover:text-[#FFE600]">@diiipakkk-08</span>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/in/deepak-shaw-btech"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] hover:text-[#FFE600] transition-all flex flex-col items-center justify-center gap-1.5 group cursor-pointer"
              >
                <span className="text-xs font-mono text-neutral-400 group-hover:text-[#FFE600]">LINKEDIN</span>
                <span className="text-sm font-bold text-white group-hover:text-[#FFE600]">Deepak-Shaw-BTech</span>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/diiipakkk-08"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] hover:text-[#FFE600] transition-all flex flex-col items-center justify-center gap-1.5 group cursor-pointer"
              >
                <span className="text-xs font-mono text-neutral-400 group-hover:text-[#FFE600]">INSTAGRAM</span>
                <span className="text-sm font-bold text-white group-hover:text-[#FFE600]">@diiipakkk-08</span>
              </a>

              {/* Email Copy */}
              <button
                onClick={handleCopyEmail}
                className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-[#FFE600] transition-all flex flex-col items-center justify-center gap-1.5 group cursor-pointer"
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
            </div>
          </div>

          {/* Footer Bar & Return to Top */}
          <div className="w-full border-t border-neutral-900 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-neutral-500">
            <div>© 2026 DEEPAK SHAW — ALL RIGHTS RESERVED.</div>
            <button
              onClick={() => scrollToSlide(0)}
              className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors cursor-pointer group"
            >
              <ArrowUp className="w-3.5 h-3.5 group-hover:text-[#FFE600] transition-colors" />
              <span>RETURN TO TOP</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
