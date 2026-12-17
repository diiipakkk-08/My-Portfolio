import { useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowRight, BookOpen, Check, Clock3, FileSearch, LockKeyhole, Monitor, Search, ShieldCheck, ShoppingBag, Smartphone, Upload, WifiOff } from 'lucide-react';

type Project = {
  name: string;
  category: string;
  summary: string;
  href: string;
  brand: string;
  accent: string;
  mobileEyebrow: string;
  mobileTitle: string;
  mobileDetail: string;
  tabs: string[];
};

const projects: Project[] = [
  {
    name: 'Kavach 2.0',
    category: 'Privacy · Local AI',
    summary: 'Inspect sensitive files before they leave your device.',
    href: 'https://github.com/diiipakkk-08/Kavach',
    brand: 'Kavach',
    accent: '#E2EBDD',
    mobileEyebrow: 'Private by default',
    mobileTitle: 'A safer way to share files.',
    mobileDetail: 'Inspect sensitive details before sharing.',
    tabs: ['Overview', 'Inspect files', 'Privacy log'],
  },
  {
    name: 'Campus Market',
    category: 'Campus commerce',
    summary: 'A trusted student marketplace built for campus life.',
    href: 'https://github.com/diiipakkk-08',
    brand: 'Campus Market',
    accent: '#E7D8C8',
    mobileEyebrow: 'Made for campus',
    mobileTitle: 'Find your next good thing.',
    mobileDetail: 'Buy and sell with verified students.',
    tabs: ['Browse', 'Messages', 'My listings'],
  },
  {
    name: 'LearnOpia',
    category: 'Education · Android sync',
    summary: 'Focused coursework that stays in sync, even offline.',
    href: 'https://github.com/diiipakkk-08',
    brand: 'LearnOpia',
    accent: '#E5DDEF',
    mobileEyebrow: 'Your learning space',
    mobileTitle: 'Learn at your own pace.',
    mobileDetail: 'Keep courses available when you are offline.',
    tabs: ['Courses', 'Current lesson', 'Offline sync'],
  },
];

function ProjectScreen({ project, activeTab }: { project: Project; activeTab: number }) {
  if (project.name === 'Kavach 2.0') {
    if (activeTab === 1) return (
      <div className="grid h-full grid-cols-[150px_minmax(0,1fr)] gap-5 bg-[#F4F5F1] p-5 text-[#1E2924] sm:grid-cols-[190px_minmax(0,1fr)] sm:p-7">
        <aside className="hidden space-y-2 border-r border-black/10 pr-4 sm:block">
          <div className="mb-7 flex items-center gap-2 font-black"><span className="grid size-7 place-items-center rounded-lg bg-[#35584B] text-white"><ShieldCheck size={15} /></span>Kavach</div>
          {['Overview', 'Inspect files', 'Privacy log'].map((item, i) => <div key={item} className={`rounded-lg px-3 py-2 text-xs ${i === 1 ? 'bg-[#DCEBDD] font-bold' : 'text-neutral-500'}`}>{item}</div>)}
        </aside>
        <div className="min-w-0">
          <div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#61796A]">Local inspection</p><span className="flex items-center gap-1 text-[10px] font-bold text-[#396347]"><LockKeyhole size={11} /> ON DEVICE</span></div>
          <h4 className="mt-2 text-xl font-black sm:text-2xl">Check a file</h4>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="col-span-2 rounded-xl border border-dashed border-[#8CA18E] bg-white p-4 sm:p-6"><div className="mx-auto grid size-9 place-items-center rounded-full bg-[#E9F0E8] text-[#35584B]"><Upload size={17} /></div><p className="mt-2 text-center text-xs font-bold">Drop a file to inspect</p><p className="mt-1 text-center text-[9px] text-neutral-500">Your files stay on this device</p></div>
            <div className="rounded-xl bg-white p-3"><FileSearch size={16} className="text-[#638268]" /><p className="mt-3 text-[9px] text-neutral-500">METADATA</p><p className="mt-1 text-[11px] font-bold">Review before sharing</p></div>
            <div className="rounded-xl bg-white p-3"><ShieldCheck size={16} className="text-[#638268]" /><p className="mt-3 text-[9px] text-neutral-500">PRIVACY</p><p className="mt-1 text-[11px] font-bold">No cloud upload</p></div>
          </div>
        </div>
      </div>
    );
    if (activeTab === 2) return (
      <div className="flex h-full items-center justify-center bg-[#F4F5F1] p-5 text-[#1E2924] sm:p-8">
        <div className="w-full max-w-lg rounded-2xl border border-[#DFE5DB] bg-white p-5 sm:p-7"><div className="flex size-11 items-center justify-center rounded-full bg-[#E9F0E8] text-[#35584B]"><LockKeyhole size={20} /></div><p className="mt-5 text-[10px] font-bold uppercase tracking-[.16em] text-[#61796A]">Privacy by design</p><h4 className="mt-2 text-2xl font-black">Your files stay yours.</h4><p className="mt-2 max-w-sm text-xs leading-relaxed text-neutral-500">Checks happen on your device. Nothing is sent to a remote server.</p><div className="mt-5 flex items-center gap-2 rounded-lg bg-[#F4F5F1] p-3 text-xs font-semibold"><Check size={14} className="text-[#456C50]" /> Local processing enabled</div></div>
      </div>
    );
    return (
      <div className="h-full bg-[#F4F5F1] p-5 text-[#1E2924] sm:p-7">
        <div className="flex items-center justify-between"><div className="flex items-center gap-2 font-black"><span className="grid size-7 place-items-center rounded-lg bg-[#35584B] text-white"><ShieldCheck size={15} /></span>Kavach</div><div className="flex items-center gap-4 text-[10px] text-neutral-500"><span>How it works</span><span>Privacy</span></div></div>
        <div className="mt-7 grid h-[calc(100%-56px)] grid-cols-2 items-center gap-4 sm:mt-10 sm:gap-8"><div><span className="rounded-full bg-[#E2EBDD] px-2.5 py-1 text-[9px] font-bold text-[#47684E]">PRIVATE BY DEFAULT</span><h4 className="mt-4 max-w-sm text-2xl font-black leading-tight sm:text-4xl">A safer way to share files.</h4><p className="mt-2 max-w-xs text-[10px] leading-relaxed text-neutral-500 sm:text-xs">Inspect sensitive details before they leave your device.</p><button className="mt-4 rounded-lg bg-[#35584B] px-4 py-2 text-[10px] font-bold text-white">Inspect a file</button></div><div className="hidden rounded-2xl border border-[#E0E6DB] bg-white p-4 sm:block"><div className="flex items-center justify-between"><span className="text-xs font-bold">Privacy check</span><ShieldCheck size={17} className="text-[#638268]" /></div><div className="mt-4 space-y-2">{['Location metadata', 'Image details', 'Local processing'].map((item, i) => <div key={item} className="flex items-center gap-2 rounded-lg bg-[#F4F5F1] p-2 text-[10px]"><span className="grid size-5 place-items-center rounded-full bg-[#DFEBDD] text-[#456C50]"><Check size={11} /></span>{item}<span className="ml-auto text-[9px] text-neutral-400">{i === 2 ? 'ON' : 'READY'}</span></div>)}</div></div></div>
      </div>
    );
  }

  if (project.name === 'Campus Market') {
    const names = activeTab === 1 ? ['Buyer questions', 'Pickup details', 'New message'] : activeTab === 2 ? ['My listings', 'Saved items', 'Recent activity'] : ['Textbooks', 'Calculators', 'Lab coats'];
    const icons = [BookOpen, Search, ShoppingBag];
    return (
      <div className="h-full bg-[#FBF7F2] p-5 text-[#332A25] sm:p-7">
        <div className="flex items-center justify-between"><div className="font-black tracking-tight">campus<span className="text-[#B86D54]">market</span></div><div className="hidden items-center gap-5 text-[10px] text-neutral-500 sm:flex"><span>Browse</span><span>Sell</span><span>Community</span></div><span className="rounded-full bg-[#B86D54] px-3 py-1.5 text-[9px] font-bold text-white">Student access</span></div>
        <div className="mt-5 flex items-center gap-2 rounded-full border border-[#E9DED3] bg-white px-3 py-2 text-[10px] text-neutral-400"><Search size={12} />Find something on campus…</div>
        <div className="mt-5 flex items-end justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#A46E58]">Made for your campus</p><h4 className="mt-1 text-xl font-black sm:text-2xl">{activeTab === 1 ? 'Conversations' : activeTab === 2 ? 'Your activity' : 'Find your next good thing.'}</h4></div><span className="hidden text-[9px] text-neutral-400 sm:block">Verified student community</span></div>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">{names.map((name, i) => { const Icon = icons[i]; return <div key={name} className="overflow-hidden rounded-xl border border-[#E9DED3] bg-white"><div className="grid h-16 place-items-center sm:h-24" style={{ background: ['#E7D8C8', '#DCE5DA', '#E6E0EE'][i] }}><Icon size={23} strokeWidth={1.5} className="text-[#594D44]" /></div><div className="p-2 sm:p-3"><p className="truncate text-[9px] font-bold sm:text-[11px]">{name}</p><p className="mt-1 text-[8px] text-neutral-500">{activeTab === 0 ? ['Books & notes', 'Study tools', 'Campus essentials'][i] : ['On campus', 'Today', 'Updated'][i]}</p></div></div>; })}</div>
      </div>
    );
  }

  const lessons = activeTab === 1 ? ['Getting started', 'Key concepts', 'Quick revision'] : activeTab === 2 ? ['Saved offline', 'Last synced', 'Download queue'] : ['Web foundations', 'Data structures', 'Product design'];
  return (
    <div className="h-full bg-[#F6F4FA] p-5 text-[#282430] sm:p-7">
      <div className="flex items-center justify-between"><div className="flex items-center gap-2 font-black"><span className="grid size-7 place-items-center rounded-lg bg-[#6E5C8C] text-white"><BookOpen size={15} /></span>learnopia</div><div className="hidden items-center gap-4 text-[10px] text-neutral-500 sm:flex"><span>My learning</span><span>Explore</span></div><span className="grid size-7 place-items-center rounded-full bg-[#E8E2F0] text-[10px] font-bold">DS</span></div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:mt-8 sm:gap-7"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#7B6B95]">Your learning space</p><h4 className="mt-2 text-2xl font-black leading-tight sm:text-4xl">Learn at your own pace.</h4><p className="mt-2 max-w-xs text-[10px] leading-relaxed text-neutral-500 sm:text-xs">Keep your courses in sync, even when you’re offline.</p><button className="mt-4 rounded-lg bg-[#6E5C8C] px-4 py-2 text-[10px] font-bold text-white">Continue learning</button></div><div className="rounded-xl bg-white p-3 sm:p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-bold">{activeTab === 1 ? 'Current lesson' : activeTab === 2 ? 'Offline sync' : 'Your courses'}</span>{activeTab === 2 ? <WifiOff size={13} className="text-[#75628F]" /> : <Clock3 size={13} className="text-[#75628F]" />}</div><div className="mt-3 space-y-2">{lessons.map((lesson, i) => <div key={lesson} className="flex items-center gap-2 rounded-lg bg-[#F6F4FA] p-2"><span className="grid size-6 place-items-center rounded-full bg-[#E5DDEF] text-[9px] font-bold text-[#6E5C8C]">0{i + 1}</span><span className="truncate text-[9px] font-semibold">{lesson}</span><ArrowDownRight size={11} className="ml-auto text-neutral-400" /></div>)}</div></div></div>
    </div>
  );
}

function BrowserFrame({ project, activeTab }: { project: Project; activeTab: number }) {
  return (
    <div className="device-frame overflow-hidden rounded-[14px] border border-white/15 bg-white shadow-[0_24px_70px_rgba(0,0,0,.26)]">
      <div className="flex h-8 items-center gap-1.5 border-b border-black/10 bg-[#F6F6F4] px-3"><i className="size-2 rounded-full bg-[#E7A79A]"/><i className="size-2 rounded-full bg-[#E4C783]"/><i className="size-2 rounded-full bg-[#9FC6A4]"/><span className="mx-auto max-w-[45%] truncate rounded-full bg-white px-6 py-1 text-[8px] text-neutral-400">{project.name} · preview</span></div>
      <div className="h-[245px] sm:h-[285px] md:h-[315px]"><ProjectScreen project={project} activeTab={activeTab} /></div>
    </div>
  );
}

function PhoneFrame({ project }: { project: Project }) {
  return (
    <div className="device-frame mx-auto h-[355px] w-[174px] rounded-[30px] border-[5px] border-[#171918] bg-[#171918] p-1.5 shadow-[0_25px_55px_rgba(0,0,0,.35)] sm:h-[375px] sm:w-[184px]">
      <div className="relative h-full overflow-hidden rounded-[22px] bg-[#F7F7F3]">
        <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#171918]" />
        <div className="flex h-8 items-center justify-between px-3 pt-1 text-[7px] font-bold text-neutral-500"><span>9:41</span><span>•••</span></div>
        <div className="px-3 pt-5">
          <div className="flex items-center justify-between text-[9px] font-black"><span>{project.brand}</span><span>☰</span></div>
          <div className="mt-4 rounded-2xl p-3" style={{ background: project.accent }}>
            <span className="text-[7px] font-bold uppercase tracking-[.14em] text-neutral-500">{project.mobileEyebrow}</span>
            <h4 className="mt-2 text-[17px] font-black leading-[1.05]">{project.mobileTitle}</h4>
            <p className="mt-2 text-[8px] leading-relaxed text-neutral-600">{project.mobileDetail}</p>
            <div className="mt-3 rounded-lg bg-[#252723] px-2.5 py-2 text-center text-[8px] font-bold text-white">Get started</div>
          </div>
          <div className="mt-4 flex items-center justify-between"><span className="text-[8px] font-bold">Made for you</span><span className="text-[7px] text-neutral-400">View all</span></div>
          <div className="mt-2 space-y-2">{project.tabs.slice(0, 2).map((tab, index) => <div key={tab} className="flex items-center gap-2 rounded-xl border border-black/5 bg-white p-2"><span className="grid size-7 place-items-center rounded-lg" style={{ background: project.accent }}><span className="size-2 rounded-full bg-[#6C7668]" /></span><span className="text-[8px] font-bold">{tab}</span><span className="ml-auto text-[8px] text-neutral-400">0{index + 1}</span></div>)}</div>
        </div>
      </div>
    </div>
  );
}

export function ProjectCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [mobileDevice, setMobileDevice] = useState<'desktop' | 'phone'>('desktop');
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const project = projects[activeIndex];
  const step = (direction: number) => {
    setActiveIndex((index) => (index + direction + projects.length) % projects.length);
    setActiveTab(0);
  };

  return (
    <section
      aria-label="Featured projects"
      aria-roledescription="carousel"
      className="relative"
      onTouchStart={(event) => setTouchStart(event.touches[0]?.clientX ?? null)}
      onTouchEnd={(event) => {
        if (touchStart === null) return;
        const distance = event.changedTouches[0].clientX - touchStart;
        if (Math.abs(distance) > 48) step(distance < 0 ? 1 : -1);
        setTouchStart(null);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1);
        if (event.key === 'ArrowLeft') step(-1);
      }}
      tabIndex={0}
    >
      <div key={project.name} className="project-slide-enter">
      <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
        <div aria-live="polite" aria-atomic="true">
          <p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#FFDE3D]">{project.category} <span className="mx-1.5 text-white/50">/</span> 0{activeIndex + 1}</p>
          <h3 className="font-display mt-2 text-3xl font-black tracking-[-.04em] text-white sm:text-5xl">{project.name}</h3>
          <p className="mt-1 text-xs text-white/70 sm:text-sm">{project.summary}</p>
        </div>
        <a href={project.href} target="_blank" rel="noopener noreferrer" className="mb-1 hidden shrink-0 items-center gap-2 rounded-full bg-[#FFDE3D] px-4 py-2.5 text-xs font-bold text-[#10131C] shadow-[3px_3px_0_#10131c] transition-transform hover:-translate-y-0.5 md:inline-flex">View project <ArrowRight size={14} /></a>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3 md:hidden">
        <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-1" aria-label="Preview device">
          {(['desktop', 'phone'] as const).map((device) => <button key={device} type="button" onClick={() => setMobileDevice(device)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${mobileDevice === device ? 'bg-[#FFDE3D] text-[#10131C]' : 'text-white/70'}`}><span className="flex items-center gap-1.5">{device === 'phone' ? <Smartphone size={12} /> : <Monitor size={12} />}{device}</span></button>)}
        </div>
        <a href={project.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-white">View project <ArrowRight size={13} /></a>
      </div>

      <div className="grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_180px] md:gap-4">
        <div className={`${mobileDevice === 'phone' ? 'hidden md:block' : ''}`}>
          <BrowserFrame project={project} activeTab={activeTab} />
        </div>
        <div className={`${mobileDevice === 'desktop' ? 'hidden md:block' : ''}`}><PhoneFrame project={project} /></div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="hidden flex-wrap gap-1.5 sm:flex" aria-label="Desktop preview screen">
          {project.tabs.map((tab, index) => <button type="button" key={tab} onClick={() => setActiveTab(index)} className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold transition-colors ${activeTab === index ? 'border-[#FFDE3D] bg-[#FFDE3D] text-[#10131C]' : 'border-white/25 text-white/75 hover:border-[#FFDE3D]'}`}>{tab}</button>)}
        </div>
        <div className="flex items-center justify-between gap-3 sm:ml-auto">
          <span className="font-mono text-[10px] text-white/50">Swipe or use arrows</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Previous project" className="grid size-9 place-items-center rounded-full border border-white/30 text-white transition-colors hover:border-[#FFDE3D] hover:bg-[#FFDE3D] hover:text-[#10131C]"><ArrowLeft size={15} /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next project" className="grid size-9 place-items-center rounded-full border border-white/30 text-white transition-colors hover:border-[#FFDE3D] hover:bg-[#FFDE3D] hover:text-[#10131C]"><ArrowRight size={15} /></button>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
