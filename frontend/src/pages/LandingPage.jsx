import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playChime } from '../utils/playChime';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ArrowRight,
  QrCode,
  Volume2,
  Zap,
  ShieldCheck,
  Smartphone,
  Clock,
  CheckCircle2,
  Stethoscope,
  Scissors,
  FlaskConical,
  Wrench,
  Briefcase,
  Landmark,
  Users,
  Radio,
  Sparkles,
  ChevronDown,
  BellRing,
  RotateCcw,
} from 'lucide-react';
import {
  BorderBeamContainer,
  ShimmerButton,
  SpotlightCard,
  BlurFade,
  AnimatedCounter,
  InfiniteMarquee,
  InteractiveWaitChart,
  LiveSignalDot,
} from '../components/ui/kuefy-primitives';
import { QueueCrowdView } from '../components/ui/queue-crowd-view';
import { QuickQueueFinderModal } from '../components/customer/QuickQueueFinderModal';

const HERO_PHRASES = ['your day.', 'your time.', 'your calm.', 'your pace.'];

/* Masked vertical word-rotate (Magic UI / Motion Primitives style) */
const HeroRotatingPhrase = () => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="relative inline-flex align-baseline overflow-hidden pb-[0.08em] -mb-[0.08em] pr-[0.04em]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={HERO_PHRASES[idx]}
          initial={{ y: '105%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-105%', opacity: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block whitespace-nowrap text-[#10B981]"
        >
          {HERO_PHRASES[idx]}
        </motion.span>
      </AnimatePresence>
      {/* Subtle hairline accent rule */}
      <motion.span
        key={`line-${idx}`}
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0.35 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute left-0 right-0 bottom-[0.04em] h-[2px] rounded-full bg-gradient-to-r from-[#10B981] via-[#34D399] to-transparent origin-left"
      />
    </span>
  );
};

const DEMO_STEPS = [
  {
    id: 0,
    badge: 'WAITING',
    badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
    dotColor: 'amber',
    ticket: 'A-42',
    venue: 'City Care Diagnostics',
    service: 'Blood Panel · Counter 02',
    ahead: 3,
    eta: '12 min',
    progress: 34,
    message: 'Spot secured. Feel free to grab a coffee — we’ll chime you.',
  },
  {
    id: 1,
    badge: 'CALLED NOW',
    badgeColor: 'bg-[#FF5A1F]/10 text-[#C2410C] dark:text-[#FF7A47] border-[#FF5A1F]/30',
    dotColor: 'orange',
    ticket: 'A-42',
    venue: 'City Care Diagnostics',
    service: 'Blood Panel · Counter 02',
    ahead: 0,
    eta: 'Now',
    progress: 78,
    message: 'Your turn! Please proceed to Counter 02. Audio chime sent.',
  },
  {
    id: 2,
    badge: 'SERVED',
    badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
    dotColor: 'emerald',
    ticket: 'A-42',
    venue: 'City Care Diagnostics',
    service: 'Blood Panel · Counter 02',
    ahead: 0,
    eta: 'Done',
    progress: 100,
    message: 'Visit complete. Zero minutes spent standing in a crowded lobby.',
  },
];

const VENUE_TYPES = [
  { icon: Stethoscope, label: 'Hospitals & Clinics', query: 'Clinic' },
  { icon: Scissors, label: 'Salons & Studios', query: 'Salon' },
  { icon: FlaskConical, label: 'Diagnostic Labs', query: 'Lab' },
  { icon: Wrench, label: 'Repair & Auto Centers', query: 'Repair' },
  { icon: Briefcase, label: 'Consultations', query: 'Consult' },
  { icon: Landmark, label: 'Civic & Service Desks', query: 'Service' },
  { icon: Users, label: 'Walk-in Reception', query: '' },
];

const FAQ_ITEMS = [
  {
    q: 'Do customers need to download an app?',
    a: 'No. Everything opens directly in their phone browser when they scan your QR code or search your business name.',
  },
  {
    q: 'What if someone closes the browser tab by mistake?',
    a: 'Their spot stays safe in line. They can pull their live ticket right back up using their phone number.',
  },
  {
    q: 'How fast can a clinic, salon, or shop get started?',
    a: 'Under 2 minutes. Sign in, add your desk or service name, print the ready-made QR card, and start calling tokens.',
  },
];

/* Crisp stylized QR tile (real finder squares + live emerald center) */
const MiniQrGraphic = () => (
  <div className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white dark:bg-[#09090B] border border-zinc-200/80 dark:border-white/10 p-2.5 flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:border-emerald-500/40 transition-all duration-300">
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
      {/* Top-left finder */}
      <rect x="2" y="2" width="14" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[#09090B] dark:text-white" />
      <rect x="6" y="6" width="6" height="6" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      {/* Top-right finder */}
      <rect x="32" y="2" width="14" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[#09090B] dark:text-white" />
      <rect x="36" y="6" width="6" height="6" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      {/* Bottom-left finder */}
      <rect x="2" y="32" width="14" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[#09090B] dark:text-white" />
      <rect x="6" y="36" width="6" height="6" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      {/* Clean data modules */}
      <rect x="21" y="4" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="21" y="12" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="4" y="21" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="12" y="21" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      {/* Brand emerald focal dot */}
      <rect x="20.5" y="20.5" width="7" height="7" rx="2" fill="#10B981" />
      <rect x="32" y="21" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="41" y="21" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="21" y="32" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="21" y="41" width="4" height="4" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="32" y="32" width="5" height="5" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="40" y="32" width="5" height="5" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="32" y="40" width="5" height="5" rx="1" fill="currentColor" className="text-[#09090B] dark:text-white" />
      <rect x="40" y="40" width="5" height="5" rx="1" fill="#10B981" opacity="0.65" />
    </svg>
  </div>
);

/* Compact interactive Owner Desk mockup for business visitors */
const OWNER_INITIAL = [
  { id: 42, token: 'A-42', name: 'Riya S.', service: 'General Checkup' },
  { id: 43, token: 'A-43', name: 'Arjun M.', service: 'Follow-up' },
  { id: 44, token: 'A-44', name: 'Neha K.', service: 'Lab Pickup' },
];

const OwnerDeskPreview = () => {
  const [line, setLine] = useState(OWNER_INITIAL);
  const [nextNum, setNextNum] = useState(45);
  const [served, setServed] = useState(14);
  const names = ['Vikram P.', 'Ananya R.', 'Kabir D.', 'Meera T.'];

  const handleCallNext = () => {
    setServed((s) => s + 1);
    setLine((prev) => {
      const rest = prev.slice(1);
      const guest = names[nextNum % names.length];
      return [...rest, { id: nextNum, token: `A-${nextNum}`, name: guest, service: 'Walk-in' }];
    });
    setNextNum((n) => n + 1);
  };

  const current = line[0];
  const waiting = line.slice(1);

  return (
    <div className="rounded-2xl bg-[#09090B] text-white border border-white/10 p-5 sm:p-6 shadow-card-hover">
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
            Counter 01 · Owner Desk
          </div>
          <div className="text-sm font-semibold mt-0.5">Live Queue View</div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[10.5px] font-mono text-emerald-400">
          <LiveSignalDot color="emerald" size="sm" className="scale-75" />
          {served} served
        </span>
      </div>

      {/* Currently serving row */}
      <div className="mt-4 p-4 rounded-xl bg-white/[0.05] border border-emerald-500/25 flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
            Now Serving
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex items-baseline gap-2.5 mt-0.5"
            >
              <span className="font-mono text-2xl font-bold tabular-nums">{current.token}</span>
              <span className="text-xs text-zinc-300 truncate">{current.name}</span>
            </motion.div>
          </AnimatePresence>
        </div>
        <button
          type="button"
          onClick={handleCallNext}
          className="px-3.5 py-2 rounded-full bg-[#10B981] hover:bg-[#34D399] text-[#09090B] text-xs font-semibold transition-colors cursor-pointer active:scale-95 shrink-0"
        >
          Call Next →
        </button>
      </div>

      {/* Waiting rows */}
      <div className="mt-3 space-y-2">
        {waiting.map((w, idx) => (
          <motion.div
            key={w.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono font-semibold text-zinc-300 tabular-nums">{w.token}</span>
              <span className="text-zinc-400 truncate">{w.name}</span>
            </div>
            <span className="font-mono text-[10.5px] text-zinc-500 shrink-0">
              {idx === 0 ? 'Next up' : 'Waiting'}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export const LandingPage = () => {
  const [finderOpen, setFinderOpen] = useState(false);
  const [demoStage, setDemoStage] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [chimePlayed, setChimePlayed] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  // Global Cmd+K / Ctrl+K shortcut to open the quick queue finder
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFinderOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Gentle auto-cycle for the live ticket preview (restarts on every manual stage selection)
  useEffect(() => {
    const timer = setInterval(() => {
      setDemoStage((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [cycleKey]);

  const playPreviewChime = () => {
    if (playChime({ volume: 0.24, duration: 0.8, delay: 0.14 })) {
      setChimePlayed(true);
      setTimeout(() => setChimePlayed(false), 1800);
    }
  };

  const handleSelectStage = (idx) => {
    setDemoStage(idx);
    setCycleKey((k) => k + 1);
    if (idx === 1) playPreviewChime();
  };

  const currentDemo = DEMO_STEPS[demoStage];

  return (
    <div className="relative w-full overflow-x-clip">
      {/* Subtle architectural dot grid & ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[860px] bg-dot-grid [mask-image:radial-gradient(ellipse_85%_75%_at_50%_0%,#000_50%,transparent_100%)] opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[1240px] h-[740px] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.16),rgba(16,185,129,0.06)_48%,transparent_100%)] dark:bg-[radial-gradient(closest-side,rgba(16,185,129,0.15),rgba(16,185,129,0.05)_50%,transparent_100%)]"
      />

      {/* -------------------------------------------------------------------- */}
      {/* 1. LEFT-ALIGNED EDITORIAL HERO (aligned with max-w-7xl Navbar grid)  */}
      {/* -------------------------------------------------------------------- */}
      <section className="relative pt-6 sm:pt-10 pb-3 sm:pb-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left Column: Quiet Eyebrow, Kinetic Masked Headline, Crisp Subtitle */}
          <div className="lg:col-span-7 text-left">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-4"
            >
              <Link
                to="/customer"
                className="group inline-flex items-center gap-2 text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white transition-colors"
              >
                <LiveSignalDot color="emerald" size="sm" />
                <span>Virtual queues · Zero app</span>
                <ArrowRight className="w-3 h-3 text-zinc-400 group-hover:text-[#10B981] group-hover:translate-x-0.5 transition-all" />
              </Link>
            </motion.div>

            <h1 className="text-[33px] sm:text-5xl lg:text-[64px] font-bold tracking-[-0.04em] leading-[1.06] text-[#09090B] dark:text-white">
              <span className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className="block"
                  initial={{ y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                >
                  Skip the line.
                </motion.span>
              </span>
              <span className="block overflow-hidden pt-[0.02em] pb-[0.08em]">
                <motion.span
                  className="block whitespace-nowrap"
                  initial={{ y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                >
                  Keep <HeroRotatingPhrase />
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 text-sm sm:text-base lg:text-[17px] text-zinc-600 dark:text-zinc-400 max-w-lg leading-relaxed"
            >
              Join clinic, salon, and desk queues from your phone. Walk in right when your turn chimes.
            </motion.p>
          </div>

          {/* Right Column: Clean Search Widget & Secondary Action */}
          <div className="lg:col-span-5 lg:pb-1 space-y-3">
            <BlurFade delay={0.2}>
              <BorderBeamContainer
                subtle
                duration={7}
                radius="rounded-2xl"
                innerClassName="bg-white dark:bg-[#111114] p-1.5 shadow-card"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFinderOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFinderOpen(true);
                    }
                  }}
                  aria-label="Open quick queue search"
                  className="group flex items-center gap-2 cursor-pointer select-none"
                >
                  <Search className="w-4 h-4 text-zinc-400 group-hover:text-[#10B981] ml-3 shrink-0 transition-colors" />
                  <span className="flex-1 min-w-0 py-2.5 px-1 text-left text-sm text-zinc-400 dark:text-zinc-500 truncate">
                    Search clinics, salons...
                  </span>
                  <kbd className="hidden xl:inline-flex items-center px-1.5 h-6 rounded-md border border-zinc-200 dark:border-white/10 bg-zinc-100/80 dark:bg-white/[0.05] font-mono text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mr-1 shrink-0">
                    ⌘K
                  </kbd>
                  <ShimmerButton
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFinderOpen(true);
                    }}
                    className="!rounded-xl !px-3.5 sm:!px-5 !py-2.5 !text-xs sm:!text-sm shrink-0"
                  >
                    <span className="sm:hidden">Search</span>
                    <span className="hidden sm:inline">Find Queue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </ShimmerButton>
                </div>
              </BorderBeamContainer>
            </BlurFade>

            <BlurFade
              delay={0.26}
              className="flex flex-wrap items-center gap-2 pt-0.5"
            >
              <Link
                to="/customer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#09090B] dark:text-zinc-100 bg-white/80 dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.1] border border-zinc-200/80 dark:border-white/10 transition-colors"
              >
                <Users className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Browse Live Queues</span>
              </Link>
              <button
                type="button"
                onClick={playPreviewChime}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <Volume2
                  className={`w-3.5 h-3.5 ${
                    chimePlayed ? 'text-[#10B981] animate-bounce' : ''
                  }`}
                />
                <span>{chimePlayed ? 'Played' : 'Test chime'}</span>
              </button>
            </BlurFade>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 1B. LIVE FULL-BODY QUEUE VIEW (seamless top & bottom blend!)         */}
      {/* -------------------------------------------------------------------- */}
      <section className="relative w-full">
        <QueueCrowdView />
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 2. LIVE BENTO PRODUCT PREVIEW                                        */}
      {/* -------------------------------------------------------------------- */}
      <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-10 sm:pt-14 pb-14 sm:pb-20">
        <BlurFade delay={0.12}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Interactive Live Ticket Pass Demo (7 cols) */}
            <BorderBeamContainer
              duration={8}
              radius="rounded-3xl"
              className="lg:col-span-7 shadow-card-hover"
              innerClassName="bg-[#09090B] text-white p-5 sm:p-8 flex flex-col justify-between overflow-hidden"
            >
              {/* Inner subtle radial glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-36 -right-36 w-[420px] h-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent)]"
              />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <LiveSignalDot color={currentDemo.dotColor} size="md" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                      Interactive Live Ticket Preview
                    </span>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-full bg-white/[0.06] border border-white/10">
                    {['Waiting', 'Called', 'Served'].map((label, idx) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => handleSelectStage(idx)}
                        className={`relative px-3.5 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                          demoStage === idx ? 'text-[#09090B]' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {demoStage === idx && (
                          <motion.span
                            layoutId="demo-stage-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-white"
                          />
                        )}
                        <span className="relative z-10">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Ticket Body */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentDemo.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="py-7"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider ${currentDemo.badgeColor}`}
                        >
                          <LiveSignalDot color={currentDemo.dotColor} size="sm" className="scale-75" />
                          {currentDemo.badge}
                        </span>
                        <div className="mt-3 text-5xl sm:text-7xl font-mono font-bold tracking-[-0.04em] tabular-nums text-white leading-none">
                          {currentDemo.ticket}
                        </div>
                        <div className="mt-3 text-sm font-medium text-zinc-200">{currentDemo.venue}</div>
                        <div className="text-xs text-zinc-400 font-mono mt-0.5">{currentDemo.service}</div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:min-w-[200px]">
                        <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5">
                          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                            Ahead
                          </div>
                          <div className="text-2xl font-mono font-bold tabular-nums text-white mt-0.5">
                            {currentDemo.ahead}
                          </div>
                        </div>
                        <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5">
                          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                            Est. Wait
                          </div>
                          <div
                            className={`text-2xl font-mono font-bold tabular-nums mt-0.5 ${
                              demoStage === 1
                                ? 'text-[#FF7A47]'
                                : demoStage === 2
                                ? 'text-emerald-400'
                                : 'text-white'
                            }`}
                          >
                            {currentDemo.eta}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Animated Progress Bar */}
                    <div className="mt-7">
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${currentDemo.progress}%` }}
                          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                          className={`h-full rounded-full ${
                            demoStage === 1
                              ? 'bg-[#FF5A1F]'
                              : demoStage === 2
                              ? 'bg-[#10B981]'
                              : 'bg-white'
                          }`}
                        />
                      </div>
                      <p className="mt-3 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        {currentDemo.message}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Ticket card footer */}
              <div className="relative z-10 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-emerald-400" />
                  Updates live on your phone
                </span>
                <Link
                  to="/customer"
                  className="text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  See live queues →
                </Link>
              </div>
            </BorderBeamContainer>

            {/* Daily Busy Hours Card (5 cols — plain-language preview) */}
            <SpotlightCard className="lg:col-span-5 rounded-3xl p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                      Busy hours
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white mt-0.5">
                      Sample daily queue flow
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px] font-mono font-semibold border border-emerald-500/20">
                    Preview
                  </span>
                </div>

                <InteractiveWaitChart />
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-200/70 dark:border-white/[0.07] grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-xl font-bold tabular-nums text-[#09090B] dark:text-white">
                    <AnimatedCounter value={5} suffix="s" />
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mt-0.5">
                    To join
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    <AnimatedCounter value={1} />
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mt-0.5">
                    QR scan
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold tabular-nums text-[#09090B] dark:text-white">
                    <AnimatedCounter value={0} />
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mt-0.5">
                    App installs
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </BlurFade>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 3. CLICKABLE INFINITE MARQUEE OF SUPPORTED VENUES                    */}
      {/* -------------------------------------------------------------------- */}
      <BlurFade className="py-6 border-y border-zinc-200/70 dark:border-white/[0.06] bg-white/60 dark:bg-white/[0.015]">
        <InfiniteMarquee
          speed="28s"
          items={VENUE_TYPES.map((v, idx) => {
            const Icon = v.icon;
            const href = v.query
              ? `/customer/organizations?search=${encodeURIComponent(v.query)}`
              : '/customer/organizations';
            return (
              <Link
                key={idx}
                to={href}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-zinc-50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.08] border border-zinc-200/70 dark:border-white/[0.07] hover:border-emerald-500/40 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors"
              >
                <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{v.label}</span>
              </Link>
            );
          })}
        />
      </BlurFade>

      {/* -------------------------------------------------------------------- */}
      {/* 4. FEATURES BENTO GRID (SpotlightCards with subtle motion)           */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <BlurFade className="max-w-2xl mb-10">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400 mb-3">
            Simple for everyone
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[#09090B] dark:text-white leading-[1.08]">
            Waiting in line, finally made easy.
          </h2>
        </BlurFade>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          {/* Card 1: Instant QR (4 cols) */}
          <BlurFade delay={0.05} className="md:col-span-4">
            <SpotlightCard className="group h-full p-5 sm:p-8 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div className="max-w-md">
                  <div className="w-10 h-10 rounded-xl bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] flex items-center justify-center mb-5">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#09090B] dark:text-white">
                    Scan Once, Join the Line
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Place a ready-to-print QR card at your counter or door. Customers scan with their phone camera and get a ticket instantly — no passwords needed.
                  </p>
                </div>

                <MiniQrGraphic />
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-white/[0.06] flex flex-wrap gap-2">
                {['Table Standee', 'Wall Poster', 'Save as Image', 'Print Ready'].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-white/[0.05] text-[11px] font-mono text-zinc-600 dark:text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </BlurFade>

          {/* Card 2: Gentle Sound Alert (2 cols) */}
          <BlurFade delay={0.1} className="md:col-span-2">
            <SpotlightCard
              spotlightColor="rgba(255, 90, 31, 0.14)"
              className="h-full p-7 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FF5A1F]/15 text-[#FF5A1F] flex items-center justify-center mb-5">
                  <Volume2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white">
                  Gentle Sound Alert
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Your phone rings with a clear chime and notification the moment it’s your turn — no need to stare at the screen.
                </p>
              </div>
              <button
                type="button"
                onClick={playPreviewChime}
                className="mt-6 w-full py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 dark:bg-white/[0.06] dark:hover:bg-white/10 text-xs font-semibold text-[#09090B] dark:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Volume2 className={`w-3.5 h-3.5 text-[#FF5A1F] ${chimePlayed ? 'animate-bounce' : ''}`} />
                <span>{chimePlayed ? 'Playing chime...' : 'Preview Sound'}</span>
              </button>
            </SpotlightCard>
          </BlurFade>

          {/* Card 3: No App to Download (2 cols) */}
          <BlurFade delay={0.15} className="md:col-span-2">
            <SpotlightCard className="h-full p-7 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white">
                  No App to Download
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Opens right in your phone browser. Closed the tab by mistake? Pull your ticket back anytime with your phone number.
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Works on any smartphone</span>
              </div>
            </SpotlightCard>
          </BlurFade>

          {/* Card 4: Updates Without Refreshing (2 cols) */}
          <BlurFade delay={0.2} className="md:col-span-2">
            <SpotlightCard className="h-full p-7 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-zinc-900 dark:bg-white/10 text-white flex items-center justify-center mb-5">
                  <Zap className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white">
                  Updates On Its Own
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Every time the counter calls the next guest, your turn number and wait time update live — no need to refresh.
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                <LiveSignalDot color="emerald" size="sm" />
                <span>Always live & accurate</span>
              </div>
            </SpotlightCard>
          </BlurFade>

          {/* Card 5: First Come, First Served (2 cols) */}
          <BlurFade delay={0.25} className="md:col-span-2">
            <SpotlightCard className="h-full p-7 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/[0.06] text-[#09090B] dark:text-white flex items-center justify-center mb-5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white">
                  First Come, First Served
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Everyone gets a numbered ticket in exact order so nobody cuts the line. Owners can restart from #1 every morning.
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                <Clock className="w-3.5 h-3.5" />
                <span>Clear wait time estimate</span>
              </div>
            </SpotlightCard>
          </BlurFade>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 5. 3-STEP JOURNEY (clean stack on mobile, visible rail on desktop)   */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-14 sm:py-20 border-y border-zinc-200/70 dark:border-white/[0.06] bg-white/70 dark:bg-[#0C0C0F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BlurFade className="max-w-2xl mb-10">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              How it flows
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white mt-2">
              Three calm steps from entry to counter.
            </h2>
          </BlurFade>

          <div className="relative">
            {/* Visible horizontal dashed rail connecting step badges on desktop */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-[22px] left-6 right-1/3 border-t border-dashed border-zinc-300 dark:border-white/15 z-0"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  step: '01',
                  title: 'Scan or Search',
                  desc: 'Scan the counter QR standee or search your clinic/salon online. Grab a numbered virtual pass instantly.',
                  accent: 'bg-[#09090B] dark:bg-white text-white dark:text-[#09090B]',
                },
                {
                  step: '02',
                  title: 'Roam Freely',
                  desc: 'Watch live wait time and people ahead tick down in real time from your car, café, or waiting lounge.',
                  accent: 'bg-[#FF5A1F] text-white',
                },
                {
                  step: '03',
                  title: 'Hear the Chime',
                  desc: 'When you’re next, your ticket lights up with a crisp sound alert and counter prompt. Walk straight in.',
                  accent: 'bg-[#10B981] text-[#09090B]',
                },
              ].map((item, idx) => (
                <BlurFade key={item.step} delay={idx * 0.08}>
                  <div className="relative flex flex-col h-full">
                    <div
                      className={`relative z-10 inline-flex items-center justify-center w-11 h-11 rounded-xl font-mono text-sm font-bold shadow-sm mb-4 ring-4 ring-white/90 dark:ring-[#0C0C0F] ${item.accent}`}
                    >
                      {item.step}
                    </div>
                    <div className="flex-1 p-6 rounded-2xl bg-[#F8F9FA] dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08]">
                      <h3 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </BlurFade>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 5B. FOR BUSINESSES / OWNERS SHOWCASE (interactive mini desk)         */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <BlurFade className="lg:col-span-6 space-y-5">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
              For businesses
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white leading-[1.08]">
              Run your entire line from one calm screen.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-lg leading-relaxed">
              No extra hardware or training. Open your desk on any phone or laptop and keep your lobby relaxed all day.
            </p>
            <ul className="space-y-3 pt-1 text-sm text-zinc-700 dark:text-zinc-300">
              {[
                { icon: BellRing, text: 'Call the next guest in one tap with instant chime alert' },
                { icon: QrCode, text: 'Download & print your counter QR standee anytime' },
                { icon: RotateCcw, text: 'Reset token numbers fresh to #1 every morning' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.text} className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span>{item.text}</span>
                  </li>
                );
              })}
            </ul>
            <div className="pt-2">
              <Link
                to="/organization/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] hover:opacity-90 transition-opacity"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </BlurFade>

          <BlurFade delay={0.1} className="lg:col-span-6">
            <OwnerDeskPreview />
          </BlurFade>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 5C. COMPACT FAQ ACCORDION                                            */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <BlurFade className="text-center mb-8">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-2">
            Common questions
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white">
            Quick answers before you jump in.
          </h2>
        </BlurFade>

        <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08] border-y border-zinc-200/80 dark:border-white/[0.08]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="text-sm sm:text-base font-medium text-[#09090B] dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#10B981]' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 6. HIGH-CONTRAST FINAL CTA CARD                                      */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <BlurFade>
          <BorderBeamContainer
            duration={9}
            radius="rounded-[32px]"
            innerClassName="relative overflow-hidden bg-[#09090B] text-white p-6 sm:p-14"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-dot-grid opacity-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-48 -right-20 w-[700px] h-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.22),transparent)]"
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ready in under 2 minutes</span>
                </div>
                <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06]">
                  Turn crowded lobbies into calm, live queues.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                  Launch your business queue console, print your counter QR standee, and start serving customers faster today.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
                <Link to="/organization/register" className="w-full sm:w-auto">
                  <ShimmerButton variant="emerald" className="w-full sm:w-auto justify-center !px-7 !py-3.5">
                    <span>Launch Your Queue</span>
                    <ArrowRight className="w-4 h-4" />
                  </ShimmerButton>
                </Link>
                <Link
                  to="/customer/organizations"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
                >
                  <span>Explore Directory</span>
                </Link>
              </div>
            </div>
          </BorderBeamContainer>
        </BlurFade>
      </section>

      {/* Raycast / Linear-style Live Quick Queue Finder Modal */}
      <QuickQueueFinderModal
        isOpen={finderOpen}
        onClose={() => setFinderOpen(false)}
      />
    </div>
  );
};
