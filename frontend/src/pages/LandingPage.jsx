import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  Search,
  Building2,
  Clock,
  Smartphone,
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Volume2,
  Sparkles,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* Dedicated Scrollable Queue Journey Flow Section                            */
/* (Placed in natural page scroll flow — not stuck over hero text)            */
/* -------------------------------------------------------------------------- */
const ScrollableQueueJourney = ({ playPreviewChime, chimePlayed }) => {
  return (
    <section className="relative py-14 sm:py-20 border-y border-stone-200/80 dark:border-stone-800/80 bg-[#FAF8F3]/70 dark:bg-stone-900/40 backdrop-blur-sm overflow-hidden transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Subtle Section Indicator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-[#3F6451] dark:text-[#A7D7BC]">
              LIVE QUEUE JOURNEY FLOW
            </span>
          </div>
          <span className="text-xs font-mono text-[#59665F] dark:text-stone-400 opacity-80">
            From QR standee scan to counter chime →
          </span>
        </div>

        {/* Scrollable Track: Horizontal swipe on small screens, full-width on desktop */}
        <div className="overflow-x-auto scrollbar-none pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="min-w-[880px] lg:min-w-full">
            <svg
              viewBox="0 0 1200 230"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto overflow-visible select-none"
            >
              <defs>
                {/* Main Flow Gradient */}
                <linearGradient id="journeyFlowGrad" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#184E38" stopOpacity="0.2" />
                  <stop offset="15%" stopColor="#184E38" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#D95D39" stopOpacity="0.9" />
                  <stop offset="85%" stopColor="#10B981" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.2" />
                </linearGradient>

                {/* Ambient Soft Glow */}
                <linearGradient id="journeyFlowGlow" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#184E38" stopOpacity="0" />
                  <stop offset="20%" stopColor="#184E38" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#D95D39" stopOpacity="0.25" />
                  <stop offset="85%" stopColor="#10B981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>

                {/* Soft Blur Filter */}
                <filter id="journeyGlowBlur" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Ambient Glow Trail */}
              <path
                d="M 40 135 C 220 205, 400 75, 580 125 C 760 175, 940 65, 1160 115"
                stroke="url(#journeyFlowGlow)"
                strokeWidth="18"
                fill="none"
                filter="url(#journeyGlowBlur)"
              />

              {/* Echo Dashed Curve */}
              <path
                d="M 40 148 C 220 218, 400 88, 580 138 C 760 188, 940 78, 1160 128"
                stroke="currentColor"
                className="text-[#184E38]/20 dark:text-emerald-500/15"
                strokeWidth="1"
                strokeDasharray="4 6"
                fill="none"
              />

              {/* Primary Journey Flow Curve */}
              <path
                d="M 40 135 C 220 205, 400 75, 580 125 C 760 175, 940 65, 1160 115"
                stroke="url(#journeyFlowGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />

              {/* Smooth Traveling Energy Pulse along Curve */}
              <g>
                <animateMotion
                  path="M 40 135 C 220 205, 400 75, 580 125 C 760 175, 940 65, 1160 115"
                  dur="11s"
                  repeatCount="indefinite"
                  calcMode="linear"
                  keyTimes="0; 0.16; 0.28; 0.48; 0.60; 0.82; 0.92; 0.98; 1"
                  keyPoints="0; 0.126; 0.126; 0.483; 0.483; 0.858; 0.858; 1; 1"
                />
                <animate
                  attributeName="opacity"
                  dur="11s"
                  repeatCount="indefinite"
                  keyTimes="0; 0.04; 0.94; 1"
                  values="0; 1; 1; 0"
                />
                <circle cx="0" cy="0" r="14" className="fill-[#184E38]/20 dark:fill-emerald-400/20" />
                <circle cx="0" cy="0" r="6" className="fill-[#184E38] dark:fill-emerald-400 shadow-sm" />
              </g>

              {/* Waypoint 1: Joined */}
              <g transform="translate(180, 156)" className="cursor-default">
                <circle r="18" className="fill-[#184E38]/10 dark:fill-emerald-400/10" />
                <circle r="9" className="fill-[#FAF8F3] dark:fill-[#151D18] stroke-[#184E38] dark:stroke-emerald-400" strokeWidth="2.5" />
                <circle r="3.5" className="fill-[#184E38] dark:fill-emerald-400" />
                <rect x="-65" y="24" width="130" height="26" rx="13" className="fill-white dark:fill-stone-800 stroke-stone-200 dark:stroke-stone-700 shadow-2xs" strokeWidth="1" />
                <text y="41" textAnchor="middle" className="fill-[#184E38] dark:fill-[#A7D7BC] font-mono text-[10.5px] font-bold uppercase tracking-wider">
                  01. Joined Remotely
                </text>
              </g>

              {/* Waypoint 2: Roaming & Saved Time */}
              <g transform="translate(580, 125)" className="cursor-default">
                <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}>
                  <circle r="20" className="fill-[#D95D39]/15" />
                  <circle r="10" className="fill-[#FAF8F3] dark:fill-[#151D18] stroke-[#D95D39]" strokeWidth="2.5" />
                  <circle r="4" className="fill-[#D95D39]" />
                  <rect x="-78" y="-48" width="156" height="26" rx="13" className="fill-white dark:fill-stone-800 stroke-stone-200 dark:stroke-stone-700 shadow-2xs" strokeWidth="1" />
                  <text y="-31" textAnchor="middle" className="fill-[#D95D39] font-mono text-[10.5px] font-bold uppercase tracking-wider">
                    02. 12 min saved • Roam
                  </text>
                </motion.g>
              </g>

              {/* Waypoint 3: Expanding Pulse Ring (separate from button bounds so focus ring stays steady) */}
              <g transform="translate(1000, 103)" aria-hidden="true" className="pointer-events-none">
                <motion.circle
                  r="20"
                  stroke="#10B981"
                  strokeWidth="1.5"
                  fill="none"
                  animate={{ scale: [1, 2.3], opacity: [0.75, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                />
              </g>

              {/* Waypoint 3: Now Serving & Chime */}
              <g
                transform="translate(1000, 103)"
                onClick={playPreviewChime}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    playPreviewChime();
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label="Play preview chime"
                className="cursor-pointer group focus:outline-none focus-visible:outline-none"
              >
                <circle
                  r="25"
                  fill="none"
                  strokeWidth="2"
                  className="stroke-emerald-500 opacity-0 group-focus-visible:opacity-100 transition-opacity"
                />
                <circle r="20" className="fill-emerald-500/15 group-hover:fill-emerald-500/25 transition-colors" />
                <circle r="10" className="fill-[#FAF8F3] dark:fill-[#151D18] stroke-emerald-500" strokeWidth="2.5" />
                <circle r="4" className="fill-emerald-500" />
                <rect
                  x="-85"
                  y="24"
                  width="170"
                  height="26"
                  rx="13"
                  className={`fill-white dark:fill-stone-800 shadow-2xs group-hover:shadow transition-all ${
                    chimePlayed
                      ? 'stroke-emerald-500 dark:stroke-emerald-400'
                      : 'stroke-stone-200 dark:stroke-stone-700'
                  }`}
                  strokeWidth={chimePlayed ? '1.5' : '1'}
                />
                <text y="41" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 font-mono text-[10.5px] font-bold uppercase tracking-wider">
                  {chimePlayed ? '03. Chime Playing 🔔' : '03. Window 03 Ready 🔔'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* Main Landing Page Component                                                */
/* -------------------------------------------------------------------------- */
export const LandingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [chimePlayed, setChimePlayed] = useState(false);
  const chimeTimeoutRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (chimeTimeoutRef.current) {
        clearTimeout(chimeTimeoutRef.current);
      }
    };
  }, []);

  const playPreviewChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.onended = () => {
        audioCtx.close().catch(() => {});
      };
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
      setChimePlayed(true);
      if (chimeTimeoutRef.current) {
        clearTimeout(chimeTimeoutRef.current);
      }
      chimeTimeoutRef.current = setTimeout(() => setChimePlayed(false), 2000);
    } catch (e) {
      console.warn('Audio chime failed:', e);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/customer/organizations?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/customer');
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F5F2EB] text-[#1C2520] dark:bg-[#131B17] dark:text-[#E8EFEA] selection:bg-[#184E38] selection:text-white overflow-hidden transition-colors duration-200">
      {/* Ambient Floating Glow Blobs */}
      <motion.div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full pointer-events-none transform-gpu will-change-transform bg-[radial-gradient(circle,_rgba(235,228,213,0.85)_0%,_transparent_70%)] dark:bg-[radial-gradient(circle,_rgba(24,78,56,0.25)_0%,_transparent_70%)]"
        animate={{
          x: [0, 30, -20, 0],
          y: [0, 40, -10, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/3 -right-36 w-[450px] h-[450px] rounded-full pointer-events-none transform-gpu will-change-transform bg-[radial-gradient(circle,_rgba(232,224,206,0.8)_0%,_transparent_70%)] dark:bg-[radial-gradient(circle,_rgba(24,78,56,0.22)_0%,_transparent_70%)]"
        animate={{
          x: [0, -40, 20, 0],
          y: [0, -30, 15, 0],
          scale: [1, 1.05, 0.95, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* 1. Hero Section (Clean, spacious, zero overlapping clutter) */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Eyebrow Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF8F3]/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 text-[#3F6451] dark:text-[#A7D7BC] text-[11px] font-bold tracking-[0.2em] uppercase mb-8 shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#184E38] dark:text-[#A7D7BC]" />
            <span>MORE TIME FOR WHAT MATTERS</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#184E38] dark:bg-[#A7D7BC] animate-ping" />
          </motion.div>

          {/* Editorial Serif Heading */}
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-[76px] font-normal text-[#1A231E] dark:text-white leading-[1.06] tracking-tight">
            <motion.span
              className="inline-block"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              Your day shouldn’t
            </motion.span>{' '}
            <br className="hidden sm:inline" />
            <motion.span
              className="inline-block text-[#184E38] dark:text-[#A7D7BC] italic font-serif"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              have to stand still.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-6 text-base sm:text-xl text-[#59665F] dark:text-stone-300 max-w-2xl mx-auto font-normal leading-relaxed"
          >
            Join queues remotely with zero app downloads or accounts. We keep your spot safe and chime when it’s your turn.
          </motion.p>

          {/* Search Bar for Customer Queues */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-10 max-w-xl mx-auto"
          >
            <form
              onSubmit={handleSearch}
              className="p-2 bg-white dark:bg-stone-900 rounded-2xl shadow-soft-float border border-stone-200/80 dark:border-stone-800 flex items-center gap-2 transition-all hover:shadow-soft-lift"
            >
              <div className="pl-3 text-[#184E38] dark:text-[#A7D7BC]">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search clinics, salons, diagnostic centers..."
                className="flex-1 px-2 py-2 text-sm text-[#1A231E] dark:text-stone-100 placeholder:text-stone-400 bg-transparent focus:outline-none"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="relative overflow-hidden px-5 py-2.5 bg-[#184E38] hover:bg-[#123E2C] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Find Queue
              </motion.button>
            </form>
          </motion.div>

          {/* Action Links */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-medium"
          >
            <Link
              to="/customer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[#37433C] dark:text-stone-200 hover:text-[#184E38] dark:hover:text-white bg-white/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 rounded-xl shadow-2xs hover:shadow-xs transition-all active:scale-95"
            >
              <Users className="w-4 h-4 text-[#184E38] dark:text-[#A7D7BC]" />
              <span>Browse All Queues</span>
            </Link>
            <Link
              to="/organization/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[#184E38] dark:text-[#E2EDE7] bg-[#E2EDE7]/70 dark:bg-[#184E38]/30 hover:bg-[#E2EDE7] dark:hover:bg-[#184E38]/50 border border-[#C5DCCF]/80 dark:border-[#2D5A43] rounded-xl transition-all active:scale-95"
            >
              <Building2 className="w-4 h-4" />
              <span>Business Owner Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          {/* Audio Chime Preview Trigger */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="mt-6 flex justify-center"
          >
            <button
              type="button"
              onClick={playPreviewChime}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 dark:bg-stone-900/60 hover:bg-white dark:hover:bg-stone-800/80 border border-stone-200/80 dark:border-stone-800 text-xs text-[#3F6451] dark:text-[#A7D7BC] font-medium shadow-2xs hover:shadow-xs transition-all cursor-pointer active:scale-95"
              title="Click to test harmonic airport chime sound"
            >
              <Volume2 className={`w-3.5 h-3.5 ${chimePlayed ? 'text-emerald-600 animate-bounce' : ''}`} />
              <span>{chimePlayed ? 'Chime Broadcasted!' : 'Test Airport Chime'}</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* 2. Dedicated Scrollable Journey Flow (Natural scroll, un-cluttered) */}
      <ScrollableQueueJourney
        playPreviewChime={playPreviewChime}
        chimePlayed={chimePlayed}
      />

      {/* 3. How it Works Section */}
      <section className="py-20 bg-white/70 dark:bg-stone-900/60 border-t border-stone-200/80 dark:border-stone-800 transition-colors duration-200 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#3F6451] dark:text-[#A7D7BC] uppercase">
              SEAMLESS 3-STEP EXPERIENCE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A231E] dark:text-white mt-2 tracking-tight">
              How Kuefy works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#59665F] dark:text-stone-400">
              Designed for physical businesses and modern customers who value their time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-[#FAF8F3]/90 dark:bg-stone-900/90 rounded-3xl p-8 border border-stone-200/80 dark:border-stone-800 shadow-2xs hover:shadow-soft-float transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#E2EDE7] dark:bg-[#184E38]/40 text-[#184E38] dark:text-[#A7D7BC] flex items-center justify-center mb-6 font-mono font-bold text-lg border border-[#C5DCCF]/70 dark:border-[#2D5A43]">
                01
              </div>
              <h3 className="font-serif text-xl font-normal text-[#1A231E] dark:text-white mb-2">
                Scan or Find Online
              </h3>
              <p className="text-sm text-[#59665F] dark:text-stone-400 leading-relaxed">
                Scan the counter QR standee or search your favorite clinic, salon, or service center online. No app download needed.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#FAF8F3]/90 dark:bg-stone-900/90 rounded-3xl p-8 border border-stone-200/80 dark:border-stone-800 shadow-2xs hover:shadow-soft-float transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#E2EDE7] dark:bg-[#184E38]/40 text-[#184E38] dark:text-[#A7D7BC] flex items-center justify-center mb-6 font-mono font-bold text-lg border border-[#C5DCCF]/70 dark:border-[#2D5A43]">
                02
              </div>
              <h3 className="font-serif text-xl font-normal text-[#1A231E] dark:text-white mb-2">
                Live Turn Tracker
              </h3>
              <p className="text-sm text-[#59665F] dark:text-stone-400 leading-relaxed">
                Get a digital boarding pass on your mobile. Your live queue position and estimated wait time update smoothly in real time.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#FAF8F3]/90 dark:bg-stone-900/90 rounded-3xl p-8 border border-stone-200/80 dark:border-stone-800 shadow-2xs hover:shadow-soft-float transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#E2EDE7] dark:bg-[#184E38]/40 text-[#184E38] dark:text-[#A7D7BC] flex items-center justify-center mb-6 font-mono font-bold text-lg border border-[#C5DCCF]/70 dark:border-[#2D5A43]">
                03
              </div>
              <h3 className="font-serif text-xl font-normal text-[#1A231E] dark:text-white mb-2">
                Audible Chime Alert
              </h3>
              <p className="text-sm text-[#59665F] dark:text-stone-400 leading-relaxed">
                When your ticket is called by the counter staff, a gentle chime plays and your screen notifies you to step right in.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Feature Bento Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[11px] font-bold tracking-[0.2em] text-[#3F6451] dark:text-[#A7D7BC] uppercase">
            ENGINEERED FOR SPEED
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A231E] dark:text-white mt-2 tracking-tight">
            Built for peace of mind
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-8 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-soft-float">
            <Smartphone className="w-6 h-6 text-[#184E38] dark:text-[#A7D7BC] mb-4" />
            <h3 className="font-serif text-lg font-normal text-[#1A231E] dark:text-white mb-2">
              Zero Friction Guest Entry
            </h3>
            <p className="text-xs text-[#59665F] dark:text-stone-400 leading-relaxed">
              Customers just enter their name and phone number. No passwords, no accounts, no app downloads.
            </p>
          </div>

          <div className="p-8 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-soft-float">
            <Zap className="w-6 h-6 text-[#184E38] dark:text-[#A7D7BC] mb-4" />
            <h3 className="font-serif text-lg font-normal text-[#1A231E] dark:text-white mb-2">
              Live WebSocket Sync
            </h3>
            <p className="text-xs text-[#59665F] dark:text-stone-400 leading-relaxed">
              Instant position sync across counter staff consoles, customer mobile screens, and lounge TVs.
            </p>
          </div>

          <div className="p-8 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-soft-float">
            <Clock className="w-6 h-6 text-[#184E38] dark:text-[#A7D7BC] mb-4" />
            <h3 className="font-serif text-lg font-normal text-[#1A231E] dark:text-white mb-2">
              High-Velocity Operator Desk
            </h3>
            <p className="text-xs text-[#59665F] dark:text-stone-400 leading-relaxed">
              Counter staff can call next, serve, and complete tickets with keyboard shortcuts in seconds.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Bottom CTA Banner */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto relative z-10">
        <div className="bg-[#184E38] rounded-3xl p-8 sm:p-14 text-white text-center relative overflow-hidden shadow-soft-lift">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="font-serif text-3xl sm:text-5xl font-normal leading-tight">
              Ready to eliminate waiting lines forever?
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#C5DCCF]">
              Set up your business queues in 3 minutes. Zero setup fees, instant virtual lines.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/organization/register"
                className="px-6 py-3 bg-[#FAF8F3] hover:bg-white text-[#184E38] text-sm font-semibold rounded-xl shadow-xs transition-all active:scale-95"
              >
                Register Your Business
              </Link>
              <Link
                to="/customer"
                className="px-6 py-3 bg-[#2D5A43] hover:bg-[#3F6451] text-white text-sm font-semibold rounded-xl transition-all border border-[#5E987B]/40 active:scale-95"
              >
                Explore Live Queues
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
