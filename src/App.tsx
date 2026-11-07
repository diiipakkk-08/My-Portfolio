import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Reveal } from './components/Reveal';
import { InteractiveAvatar } from './components/InteractiveAvatar';
import { linkedinPosts, portfolioProfile, projects } from './content';
import { ExternalLink, ArrowRight, ArrowUpRight, Code2, Layers3, Wrench } from 'lucide-react';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('about');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);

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

  // Scroll listener keeps the avatar handoff and current section in sync.
  useEffect(() => {
    const sectionIds = ['about', 'intro', 'projects', 'skills', 'writing', 'connect'];

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const winH = window.innerHeight;

      // 1. Continuous Hero Scroll Progress: completes as the intro docks the avatar.
      const hp = Math.min(Math.max(scrollY / winH, 0), 1);
      setHeroScrollProgress(hp);

      // 2. Active Section ScrollSpy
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
    <div className="relative w-full font-sans antialiased selection:bg-[#FFDE3D] selection:text-[#10131C]">
      {/* Dynamic Header */}
      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />

      {/* =========================================================================
          SECTION 01: HERO LANDING
          - Left: Massive Heading "I solve real-world problems."
          - Right: Large Lego Avatar (62vh) waving hello!
          ========================================================================= */}
      <section
        id="about"
        className="snap-section portfolio-grid portfolio-grid-dark relative min-h-screen w-full bg-[#2860E8] text-white flex items-center overflow-hidden pt-20 px-6 md:px-16"
      >
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 items-center min-h-[calc(100vh-5rem)]">
          {/* Left Column (50%): Massive Tagline */}
          <div className="w-full flex flex-col justify-center py-12 md:pr-8 z-10">
            <Reveal variant="blur-in" delay={150} duration={850}>
              <p className="mb-5 font-mono text-[10px] uppercase tracking-[.22em] text-white/75 sm:text-xs">Computer science · product builder</p>
              <h1 className="font-display max-w-3xl text-5xl sm:text-7xl md:text-6xl lg:text-7xl xl:text-8xl 2xl:text-9xl font-black tracking-[-0.065em] leading-[0.9] text-white break-words">
                <span className="block">I solve</span>
                <span className="block font-serif font-medium italic normal-case tracking-[-0.055em] text-[#FFDE3D]">real-world</span>
                <span className="block">problems.</span>
              </h1>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">I build useful digital products with thoughtful user experiences and solid engineering.</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button onClick={() => scrollToSection('projects')} className="inline-flex items-center gap-2 rounded-full bg-[#FFDE3D] px-5 py-3 text-xs font-bold text-[#10131C] transition-transform hover:-translate-y-0.5">Explore my work <ArrowRight size={14} /></button>
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/60">Kolkata, India · B.Tech CSE</span>
              </div>
            </Reveal>
          </div>

          {/* Right Column (50%): Reserved for the large Avatar */}
          <div className="hidden md:block w-full h-full" />
        </div>
      </section>

      {/* =========================================================================
          SECTION 02: PERSONAL INTRO
          Portrait and a few clear details, alongside the existing avatar movement.
          ========================================================================= */}
      <section
        id="intro"
        className="snap-section portfolio-grid portfolio-grid-light relative min-h-screen w-full bg-[#F7F7F3] text-neutral-950 flex items-center px-6 md:px-16 py-24"
      >
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="hidden md:block md:col-span-4" />
          <div className="md:col-span-8">
            <div className="mb-6 font-mono text-[10px] uppercase tracking-[.18em] text-neutral-500">A little about me</div>
            <div className="grid grid-cols-[110px_minmax(0,1fr)] sm:grid-cols-[180px_minmax(0,1fr)] gap-5 sm:gap-8 items-center">
              <div className="aspect-[4/5] overflow-hidden rounded-[3px] bg-[#D7D5CC] shadow-[8px_8px_0_#2860E8]">
                <img src="/portrait.png" alt="Deepak Shaw" className="h-full w-full scale-[1.8] object-cover object-[22%_center] origin-[22%_50%]" />
              </div>
              <div>
                <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-[-.055em] leading-[.95]">Deepak <span className="font-serif font-normal italic text-[#2860E8]">Shaw</span></h2>
                <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-neutral-600">Computer Science student building thoughtful, useful software.</p>
                <div className="mt-5 flex flex-wrap gap-2 text-[10px] sm:text-xs font-semibold">
                  <span className="border border-neutral-300 px-2.5 py-1.5">B.Tech CSE · 2024–2028</span>
                  <span className="border border-neutral-300 px-2.5 py-1.5">Kolkata, India</span>
                </div>
                <a href="https://www.linkedin.com/in/deepak-shaw-btech" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider hover:text-[#2860E8]">More about me <ArrowRight size={14} /></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03: PROJECTS */}
      <section
        id="projects"
        className="snap-section portfolio-grid portfolio-grid-dark relative min-h-screen w-full bg-[#092B46] text-white flex items-center px-6 md:px-16 py-24"
      >
        <div className="w-full max-w-7xl mx-auto">
          <div className="mb-10 flex items-end justify-between gap-5 border-b border-white/15 pb-6 pr-16 md:pr-28">
            <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#FFDE3D]">Selected work · 01—03</p><h2 className="font-display mt-3 text-4xl font-black tracking-[-.05em] sm:text-6xl">Things I’ve built</h2></div>
            <span className="hidden font-mono text-xs text-white/50 sm:block">Hover a card to explore ↗</span>
          </div>
          <div className="grid gap-4 pr-14 md:grid-cols-2 md:pr-20 lg:grid-cols-3 lg:pr-44">
            {projects.map((project, index) => (
              <a key={project.name} href={project.href} target="_blank" rel="noopener noreferrer" className="project-card group relative flex min-h-[310px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#101D30] p-6 transition-all duration-300 hover:-translate-y-2 hover:border-[#FFDE3D]/70 hover:bg-[#14243A] hover:shadow-[0_20px_50px_rgba(0,0,0,.28)] focus-visible:outline-2 focus-visible:outline-[#FFDE3D]">
                <div className="flex items-center justify-between"><span className="font-mono text-[10px] uppercase tracking-[.15em] text-white/45">PROJECT 0{index + 1}</span><ArrowUpRight size={17} className="text-white/50 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FFDE3D]" /></div>
                <div className="project-card-art my-6 aspect-[16/9] overflow-hidden rounded-xl" style={{ backgroundColor: project.accent }}><img src={project.preview} alt={`${project.name} interface preview`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" /></div>
                <div className="mt-auto"><h3 className="font-display text-2xl font-black tracking-[-.04em]">{project.name}</h3><p className="mt-2 text-sm leading-relaxed text-white/65">{project.summary}</p><div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[9px] uppercase tracking-[.12em] text-white/45"><span>{project.category}</span><span className="text-[#FFDE3D] transition-transform group-hover:translate-x-1">Explore ↗</span></div></div>
              </a>
            ))}
          </div>
        </div>
      </section>
      {/* SECTION 04: SKILLS */}
      <section id="skills" className="snap-section portfolio-grid portfolio-grid-light relative min-h-screen w-full bg-[#F7F7F3] text-neutral-950 flex items-center px-6 md:px-16 py-24">
        <div className="w-full max-w-7xl mx-auto pr-14 md:pr-20 lg:pr-44">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#2860E8]">Tools I work with</p>
          <h2 className="font-display mt-3 text-4xl font-black tracking-[-.05em] sm:text-6xl">Skills & toolkit</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { title: 'Languages', icon: Code2, items: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C'] },
              { title: 'Frontend', icon: Layers3, items: ['React', 'HTML & CSS', 'Tailwind CSS', 'Responsive UI'] },
              { title: 'Tools & practice', icon: Wrench, items: ['Git & GitHub', 'Node.js', 'REST APIs', 'DSA', 'Figma'] },
            ].map(({ title, icon: Icon, items }, index) => <article key={title} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-[5px_5px_0_#2860E8] transition-transform hover:-translate-y-1"><span className="grid size-11 place-items-center rounded-xl bg-[#EAF0FF] text-[#2860E8]"><Icon size={21} /></span><p className="mt-6 font-mono text-[10px] uppercase tracking-[.15em] text-neutral-400">0{index + 1}</p><h3 className="mt-1 text-xl font-black">{title}</h3><div className="mt-4 flex flex-wrap gap-2">{items.map((item) => <span key={item} className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700">{item}</span>)}</div></article>)}
          </div>
        </div>
      </section>
      {/* SECTION 05: EXPERIENCE & NOTES */}
      <section
        id="writing"
        className="snap-section portfolio-grid portfolio-grid-light relative min-h-screen w-full bg-[#FFDE3D] text-neutral-950 flex items-center px-6 md:px-16 py-24"
      >
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-9 space-y-8">
            <div className="flex items-end justify-between gap-4 border-b border-neutral-400/50 pb-5 pr-16 md:pr-28">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#174AAB]">EXPERIENCE · NOTES · COMMUNITY</span>
                <h2 className="font-display mt-2 text-4xl sm:text-5xl md:text-6xl font-black tracking-tight">A little more</h2>
              </div>
              <a href="https://www.linkedin.com/in/deepak-shaw-btech" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex items-center gap-2 text-sm font-bold hover:text-[#174AAB]">
                LinkedIn <ExternalLink size={15} />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-6 items-center">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 bg-[#D6D4CC] shadow-sm">
                <img src="/portrait.png" alt="Portrait of Deepak Shaw" className="h-full w-full scale-[1.7] object-cover object-[22%_center] origin-[22%_50%]" loading="lazy" />
              </div>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-2xl sm:text-3xl font-black">Deepak Shaw</h3>
                  <span className="rounded-full bg-[#2860E8] px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-white">CSE · BPPIMT</span>
                </div>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-neutral-600">
                  Computer Science student building and learning in public. Campus Market reached {portfolioProfile.campusMarket.activeUsers} active users and {portfolioProfile.campusMarket.transactions} peer-to-peer transactions during its first production phase.
                </p>
                <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                  <span className="text-xs font-semibold text-neutral-700"><strong className="text-lg font-black">{portfolioProfile.campusMarket.activeUsers}</strong> active users</span>
                  <span className="text-xs font-semibold text-neutral-700"><strong className="text-lg font-black">{portfolioProfile.campusMarket.transactions}</strong> transactions</span>
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">Education · {portfolioProfile.degree} · {portfolioProfile.education} · {portfolioProfile.years}</p>
                <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">Experience · {portfolioProfile.experience.organization} · {portfolioProfile.experience.location}</p>
                <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">{portfolioProfile.location} · {portfolioProfile.community}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {linkedinPosts.map((post, index) => (
                <a key={post.title} href={post.href} target="_blank" rel="noopener noreferrer" className={`group rounded-2xl border border-neutral-300 bg-[#F7F7F3]/95 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${index === 0 ? 'hover:border-[#2860E8]/60' : 'hover:border-[#174AAB]/60'}`}>
                  <span className={`font-mono text-[10px] uppercase tracking-[0.16em] ${index === 0 ? 'text-[#2860E8]' : 'text-[#174AAB]'}`}>{post.type}</span>
                  <h3 className="mt-3 text-xl font-black leading-tight group-hover:underline">{post.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">{post.summary}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider">Read on LinkedIn <ArrowRight size={14} /></span>
                </a>
              ))}
            </div>
          </div>
          <div className="hidden lg:block lg:col-span-3" />
        </div>
      </section>

      {/* SECTION 06: CONNECT */}
      <section
        id="connect"
        className="snap-section portfolio-grid portfolio-grid-dark relative min-h-screen w-full bg-[#070B14] text-white flex flex-col justify-between px-6 md:px-16 py-24"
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
                  className="font-display text-2xl sm:text-4xl md:text-5xl font-black text-white hover:text-[#FFDE3D] underline underline-offset-8 transition-colors cursor-pointer text-left"
                >
                  deepak@bppimt.ac.in
                </button>
                {copiedEmail && (
                  <p className="font-mono text-xs text-[#FFDE3D] mt-2">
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
                  className="text-white hover:text-[#FFDE3D] transition-colors flex items-center gap-1"
                >
                  <span>LinkedIn</span>
                  <ExternalLink size={16} />
                </a>
                <a
                  href="https://github.com/diiipakkk-08"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#FFDE3D] transition-colors flex items-center gap-1"
                >
                  <span>GitHub</span>
                  <ExternalLink size={16} />
                </a>
                <a
                  href="https://www.instagram.com/diiipakkk._08/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#FFDE3D] transition-colors flex items-center gap-1"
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

        <footer className="w-full max-w-7xl mx-auto flex items-center justify-between border-t border-neutral-800 pt-8 pr-14 font-mono text-xs text-neutral-500 md:pr-20 lg:pr-44">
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
