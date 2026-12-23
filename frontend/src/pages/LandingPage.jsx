import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  { icon: Stethoscope, label: 'Hospitals & Clinics' },
  { icon: Scissors, label: 'Salons & Studios' },
  { icon: FlaskConical, label: 'Diagnostic Labs' },
  { icon: Wrench, label: 'Repair & Auto Centers' },
  { icon: Briefcase, label: 'Consultations' },
  { icon: Landmark, label: 'Civic & Service Desks' },
  { icon: Users, label: 'Walk-in Reception' },
];

export const LandingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [demoStage, setDemoStage] = useState(0);
  const [chimePlayed, setChimePlayed] = useState(false);
  const navigate = useNavigate();

  // Gentle auto-cycle for the live ticket preview (resets when user interacts)
  useEffect(() => {
    const timer = setInterval(() => {
      setDemoStage((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const playPreviewChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.24, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.008, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
      setChimePlayed(true);
      setTimeout(() => setChimePlayed(false), 1800);
    } catch (e) {
      console.warn('Audio chime failed:', e);
    }
  };

  const handleSelectStage = (idx) => {
    setDemoStage(idx);
    if (idx === 1) playPreviewChime();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/customer/organizations?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/customer');
    }
  };

  const currentDemo = DEMO_STEPS[demoStage];

  return (
    <div className="relative w-full overflow-x-clip">
      {/* Subtle architectural dot grid & ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-dot-grid [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_55%,transparent_100%)] opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.16),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.14),transparent_68%)] blur-2xl"
      />

      {/* -------------------------------------------------------------------- */}
      {/* 1. LEFT-ALIGNED EDITORIAL HERO (aligned with max-w-7xl Navbar grid)  */}
      {/* -------------------------------------------------------------------- */}
      <section className="relative pt-6 sm:pt-10 pb-3 sm:pb-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left Column: Eyebrow, Crisp Display Headline, Subtitle */}
          <div className="lg:col-span-7 text-left">
            <BlurFade delay={0}>
              <Link
                to="/customer"
                className="group inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-white/[0.05] backdrop-blur-md border border-zinc-200/80 dark:border-white/10 shadow-2xs hover:border-emerald-500/45 transition-colors mb-5"
              >
                <LiveSignalDot color="emerald" size="sm" />
                <span className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300">
                  Real-time virtual queues · Zero app
                </span>
                <ArrowRight className="w-3 h-3 text-zinc-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </BlurFade>

            <BlurFade delay={0.06}>
              <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-[-0.04em] leading-[1.03] text-[#09090B] dark:text-white">
                Skip the line.
                <br />
                Keep{' '}
                <span className="relative inline-block whitespace-nowrap">
                  <span className="relative z-10 text-[#09090B] dark:text-white">
                    your day
                  </span>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 right-0 bottom-1 sm:bottom-1.5 h-[0.26em] rounded-sm bg-emerald-400/35 dark:bg-emerald-400/30 origin-left -z-0"
                  />
                </span>
                <span className="text-[#10B981]">.</span>
              </h1>
            </BlurFade>

            <BlurFade delay={0.14}>
              <p className="mt-4 text-sm sm:text-base lg:text-[17px] text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
                Join clinic, salon, and service queues from your phone in seconds. Track your live position and walk in right when your counter chimes.
              </p>
            </BlurFade>
          </div>

          {/* Right Column: Search Widget, Secondary Action & Live Specs */}
          <div className="lg:col-span-5 lg:pb-1 space-y-3.5">
            <BlurFade delay={0.2}>
              <BorderBeamContainer
                subtle
                duration={7}
                radius="rounded-2xl"
                innerClassName="bg-white dark:bg-[#111114] p-1.5 shadow-card"
              >
                <form onSubmit={handleSearch} className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-zinc-400 ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search clinics, salons, labs..."
                    className="flex-1 min-w-0 py-2.5 px-1 text-sm bg-transparent text-[#09090B] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
                  />
                  <ShimmerButton
                    type="submit"
                    className="!rounded-xl !px-4 sm:!px-5 !py-2.5 !text-xs sm:!text-sm shrink-0"
                  >
                    <span>Find Queue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </ShimmerButton>
                </form>
              </BorderBeamContainer>
            </BlurFade>

            <BlurFade
              delay={0.26}
              className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5"
            >
              <div className="flex items-center gap-2">
                <Link
                  to="/customer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#09090B] dark:text-zinc-100 bg-white dark:bg-white/[0.05] hover:bg-zinc-50 dark:hover:bg-white/[0.1] border border-zinc-200/80 dark:border-white/10 shadow-2xs transition-all"
                >
                  <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Browse Live Queues</span>
                </Link>
                <button
                  type="button"
                  onClick={playPreviewChime}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <Volume2
                    className={`w-3.5 h-3.5 ${
                      chimePlayed ? 'text-emerald-500 animate-bounce' : ''
                    }`}
                  />
                  <span>{chimePlayed ? 'Played' : 'Test chime'}</span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                <span>No app needed</span>
                <span className="text-zinc-300 dark:text-zinc-700">·</span>
                <span>Fair order</span>
                <span className="text-zinc-300 dark:text-zinc-700">·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Live updates
                </span>
              </div>
            </BlurFade>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 1B. LIVE OPEN PEEPS CROWD VIEW (visible above the fold!)             */}
      {/* -------------------------------------------------------------------- */}
      <section className="relative w-full border-b border-zinc-200/70 dark:border-white/[0.06]">
        <QueueCrowdView />
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 2. LIVE BENTO PRODUCT PREVIEW (themeocean + Vasnev.art + Autopilot) */}
      {/* -------------------------------------------------------------------- */}
      <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-12 sm:pt-16 pb-16 sm:pb-24">
        <BlurFade delay={0.12}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Interactive Live Ticket Pass Demo (7 cols) */}
            <BorderBeamContainer
              duration={8}
              radius="rounded-3xl"
              className="lg:col-span-7 shadow-card-hover"
              innerClassName="bg-[#09090B] text-white p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
            >
              {/* Inner subtle radial glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl"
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
                        className={`relative px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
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
                <button
                  type="button"
                  onClick={playPreviewChime}
                  className="text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  Tap to hear turn chime →
                </button>
              </div>
            </BorderBeamContainer>

            {/* Live Analytics Bento Card (5 cols — Vasnev.art inspired) */}
            <SpotlightCard className="lg:col-span-5 rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                      Queue Throughput
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white mt-0.5">
                      Real-time load curve
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px] font-mono font-semibold border border-emerald-500/20">
                    -38% wait
                  </span>
                </div>

                <InteractiveWaitChart />
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-200/70 dark:border-white/[0.07] grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-xl font-bold tabular-nums text-[#09090B] dark:text-white">
                    <AnimatedCounter value={0} />
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mt-0.5">
                    Downloads
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    <AnimatedCounter value={100} suffix="%" />
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mt-0.5">
                    Fair order
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold tabular-nums text-[#09090B] dark:text-white">
                    <AnimatedCounter value={5} suffix="s" />
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mt-0.5">
                    To join
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </BlurFade>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 3. INFINITE MARQUEE OF SUPPORTED VENUES                              */}
      {/* -------------------------------------------------------------------- */}
      <BlurFade className="py-7 border-y border-zinc-200/70 dark:border-white/[0.06] bg-white/60 dark:bg-white/[0.015]">
        <InfiniteMarquee
          speed="28s"
          items={VENUE_TYPES.map((v, idx) => {
            const Icon = v.icon;
            return (
              <div
                key={idx}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.07] text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{v.label}</span>
              </div>
            );
          })}
        />
      </BlurFade>

      {/* -------------------------------------------------------------------- */}
      {/* 4. FEATURES BENTO GRID (SpotlightCards with subtle motion)           */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <BlurFade className="max-w-2xl mb-12">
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
            <SpotlightCard className="h-full p-7 sm:p-8 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div className="max-w-md">
                  <div className="w-10 h-10 rounded-xl bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] flex items-center justify-center mb-5">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#09090B] dark:text-white">
                    Scan Once, Join the Line
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Place a ready-to-print QR card at your counter or door. Customers scan with their phone camera and get a ticket in 5 seconds — no downloads, no passwords.
                  </p>
                </div>

                {/* Mini visual QR preview tile */}
                <div className="shrink-0 w-28 h-28 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/10 p-3 flex flex-col items-center justify-center gap-1.5 group-hover:scale-105 transition-transform duration-300">
                  <div className="grid grid-cols-5 gap-1 w-full h-full">
                    {[1,1,1,0,1, 1,0,1,1,0, 1,1,0,1,1, 0,1,1,0,1, 1,0,1,1,1].map((on, i) => (
                      <div
                        key={i}
                        className={`rounded-[2px] ${
                          on
                            ? i === 12
                              ? 'bg-[#10B981]'
                              : 'bg-[#09090B] dark:bg-white'
                            : 'bg-zinc-200/70 dark:bg-zinc-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>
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
      {/* 5. SCROLLABLE 3-STEP JOURNEY RAIL                                    */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-20 border-y border-zinc-200/70 dark:border-white/[0.06] bg-white/70 dark:bg-[#0C0C0F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BlurFade className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                How it flows
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white mt-2">
                Three calm steps from entry to counter.
              </h2>
            </div>
            <span className="md:hidden text-xs font-mono text-zinc-500 dark:text-zinc-400">
              Swipe horizontally on mobile →
            </span>
          </BlurFade>

          <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
            <div className="min-w-[780px] md:min-w-full relative">
              {/* Hairline progress rail */}
              <div className="hidden md:block absolute top-6 left-12 right-12 h-[1px] bg-zinc-200 dark:bg-white/10" />
              <div className="grid grid-cols-3 gap-6">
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
                    desc: 'When you’re next, your ticket lights up with a crisp airport chime and counter prompt. Walk straight in.',
                    accent: 'bg-[#10B981] text-[#09090B]',
                  },
                ].map((item, idx) => (
                  <BlurFade key={item.step} delay={idx * 0.08}>
                    <div className="relative h-full p-6 rounded-2xl bg-[#F8F9FA] dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08]">
                      <div
                        className={`relative z-10 inline-flex items-center justify-center w-11 h-11 rounded-xl font-mono text-sm font-bold shadow-sm mb-5 ${item.accent}`}
                      >
                        {item.step}
                      </div>
                      <h3 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </BlurFade>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/* 6. HIGH-CONTRAST FINAL CTA CARD                                      */}
      {/* -------------------------------------------------------------------- */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <BlurFade>
          <BorderBeamContainer
            duration={9}
            radius="rounded-[32px]"
            innerClassName="relative overflow-hidden bg-[#09090B] text-white p-8 sm:p-14"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-dot-grid opacity-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 right-0 w-[520px] h-[360px] rounded-full bg-emerald-500/20 blur-3xl"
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

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link to="/organization/register">
                  <ShimmerButton variant="emerald" className="!px-7 !py-3.5">
                    <span>Launch Your Queue</span>
                    <ArrowRight className="w-4 h-4" />
                  </ShimmerButton>
                </Link>
                <Link
                  to="/customer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
                >
                  <span>Explore Directory</span>
                </Link>
              </div>
            </div>
          </BorderBeamContainer>
        </BlurFade>
      </section>
    </div>
  );
};
