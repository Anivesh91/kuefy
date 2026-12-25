import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Check, Sparkles, ArrowRight } from 'lucide-react';
import { KuefyLogoMark, LiveSignalDot } from './kuefy-primitives';
import { playChime as playTurnChime } from '../../utils/playChime';

/* Unique Open Peeps (CC0) SVG assets */
const ASSET = (id) =>
  `https://wbarljqnwyapytycfglm.supabase.co/storage/v1/object/public/canvas_assets/c5b084d7-d978-4942-8775-19c92226e9c1/${id}.svg`;

const PEEPS = [
  '381d6479-f5b5-49ca-82f3-474c87c62996',
  '9df39fca-20db-4273-bf7e-488d04a13321',
  '3c8ee64a-67b3-4a2c-84d5-c665c725e7c5',
  '3ccafa92-f479-4885-a6fb-0af92993b7f6',
  '735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0',
  '3f775475-8920-4f55-b7c1-16bf192a0b1f',
  'b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca',
  '4bd0452d-b321-4488-b57a-0c52dc73ceb1',
  '5d3553c5-a46f-4238-bcb5-02ff60b0f907',
  '6669baf9-e6d8-476b-abd4-e3d52517aee8',
  '2a2fffcb-9e4e-4610-a2ec-c2c334e29001',
  '742a5c0b-c77f-4ab3-96eb-dbca387f5ff8',
  'da0b3073-d6fd-46d2-a1f6-747fbfedf2b1',
  'd9738cd5-9685-47c4-9eab-e004c4d83776',
  '706557e0-8408-4b07-bcab-2968cf4c493e',
  '45a054f3-181d-4746-983d-12be5078e2f0',
  '38ab3806-883c-4868-9198-a1db96941d06',
  '6a165ed6-e6e5-4695-9aff-bd2cd51c4b1e',
  'c5d7e55b-3899-4297-8632-a5f6a186ac05',
  '25b3470e-e046-42f5-9b36-591d37e72d28',
].map(ASSET);

const VENUES = [
  { label: 'City Care Clinic', counter: 'Counter 02', avgMin: 4 },
  { label: 'Studio Glow Salon', counter: 'Chair 04', avgMin: 6 },
  { label: 'Apex Diagnostics', counter: 'Lab 01', avgMin: 5 },
  { label: 'Metro Auto Desk', counter: 'Bay 03', avgMin: 7 },
];

const QUEUE_SIZE = 5;

/* Create initial ordered FIFO queue with guaranteed unique characters */
const buildInitialQueue = () => {
  const pool = [...PEEPS];
  // Shuffle cleanly once so initial cast looks varied yet never duplicates
  for (let i = pool.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const active = [];
  for (let i = 0; i < QUEUE_SIZE; i++) {
    active.push({
      id: 40 + i,
      ticket: `A-${40 + i}`,
      peepUrl: pool[i],
      venue: VENUES[i % VENUES.length],
    });
  }
  // Background ambient silhouettes strictly drawn from unused PEEPS (zero duplicates!)
  const bg = pool.slice(QUEUE_SIZE, QUEUE_SIZE + 6).map((url, idx) => ({
    url,
    leftPct: 6 + idx * 14 + (idx % 2) * 3,
    scale: 0.72 + (idx % 3) * 0.08,
    delay: idx * 0.4,
  }));
  return { active, bg, pool, nextCursor: QUEUE_SIZE, nextNum: 40 + QUEUE_SIZE };
};

export const QueueCrowdView = ({ className = '' }) => {
  const containerRef = useRef(null);
  const deckRef = useRef(null);
  const manualTimerRef = useRef(null);
  const chimeTimerRef = useRef(null);
  if (!deckRef.current) {
    deckRef.current = buildInitialQueue();
  }

  const [queue, setQueue] = useState(deckRef.current.active);
  const [phase, setPhase] = useState('calling'); // 'waiting' | 'calling' | 'served'
  const [servedCount, setServedCount] = useState(14);
  const [pulseKey, setPulseKey] = useState(0);
  const [hoveredId, setHoveredId] = useState(null);
  const [inView, setInView] = useState(true);
  const [parallaxX, setParallaxX] = useState(0);
  const [chimeActive, setChimeActive] = useState(false);

  const bgPeeps = deckRef.current.bg;
  const frontGuest = queue[0];

  /* Soft Web Audio chime for manual click interaction */
  const playChime = useCallback(() => {
    if (playTurnChime({ volume: 0.18, duration: 0.7, delay: 0.14 })) {
      setChimeActive(true);
      if (chimeTimerRef.current) clearTimeout(chimeTimerRef.current);
      chimeTimerRef.current = setTimeout(() => {
        setChimeActive(false);
        chimeTimerRef.current = null;
      }, 900);
    }
  }, []);

  /* Advance queue by one FIFO slot, pulling an unused unique character */
  const advanceQueue = useCallback(() => {
    setQueue((prev) => {
      const used = new Set([
        ...prev.slice(1).map((g) => g.peepUrl),
        ...deckRef.current.bg.map((b) => b.url),
      ]);
      const pool = deckRef.current.pool;
      let cursor = deckRef.current.nextCursor;
      let pickedUrl = pool[cursor % pool.length];
      for (let attempts = 0; attempts < pool.length; attempts++) {
        const candidate = pool[(cursor + attempts) % pool.length];
        if (!used.has(candidate)) {
          pickedUrl = candidate;
          cursor = cursor + attempts + 1;
          break;
        }
      }
      deckRef.current.nextCursor = cursor;
      const num = deckRef.current.nextNum++;
      const nextGuest = {
        id: num,
        ticket: `A-${num}`,
        peepUrl: pickedUrl,
        venue: VENUES[num % VENUES.length],
      };
      return [...prev.slice(1), nextGuest];
    });
    setServedCount((c) => c + 1);
    setPhase('waiting');
  }, []);

  /* Clear any pending manual timers on phase change or unmount */
  useEffect(() => {
    return () => {
      if (manualTimerRef.current) {
        clearTimeout(manualTimerRef.current);
        manualTimerRef.current = null;
      }
    };
  }, [phase]);

  useEffect(() => {
    return () => {
      if (chimeTimerRef.current) {
        clearTimeout(chimeTimerRef.current);
        chimeTimerRef.current = null;
      }
    };
  }, []);

  /* Trigger manual call next from the live counter button (prevents overlapping transitions) */
  const handleManualCallNext = () => {
    if (manualTimerRef.current) return;
    playChime();
    setPulseKey((k) => k + 1);
    if (phase === 'waiting') {
      setPhase('calling');
    } else if (phase === 'calling') {
      setPhase('served');
      manualTimerRef.current = setTimeout(() => {
        manualTimerRef.current = null;
        advanceQueue();
      }, 700);
    } else {
      advanceQueue();
    }
  };

  /* Observe visibility to pause animation cleanly offscreen */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Autonomous calm FIFO cycle */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !inView) return undefined;

    let timer;
    if (phase === 'waiting') {
      timer = setTimeout(() => {
        setPhase('calling');
        setPulseKey((k) => k + 1);
      }, 1500);
    } else if (phase === 'calling') {
      timer = setTimeout(() => {
        setPhase('served');
      }, 2200);
    } else if (phase === 'served') {
      timer = setTimeout(() => {
        advanceQueue();
      }, 950);
    }
    return () => clearTimeout(timer);
  }, [phase, inView, advanceQueue]);

  const handlePointerMove = (e) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const norm = (e.clientX - rect.left) / rect.width - 0.5;
    setParallaxX(norm * 72);
  };

  /* Responsive horizontal slot positions inside the dedicated lane left of the Counter */
  const slotRightPct = (idx) => {
    const offsets = [2, 23, 44, 65, 86];
    return `${offsets[idx] ?? 86}%`;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setParallaxX(0)}
      className={`relative w-full h-[360px] sm:h-[400px] overflow-hidden select-none bg-transparent ${className}`}
    >
      {/* Ambient emerald aura — masked cleanly to 0% before the bottom edge so no seam line appears */}
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.07, 1], opacity: [0.55, 0.85, 0.55] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-[2%] bottom-[-40px] w-[580px] h-[440px] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.22),transparent)] [mask-image:linear-gradient(to_top,transparent_0%,transparent_12%,black_45%,black_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[4%] bottom-[-50px] w-[500px] h-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(113,113,122,0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.08),transparent)] [mask-image:linear-gradient(to_top,transparent_0%,transparent_12%,black_45%,black_100%)]"
      />

      {/* Soft left edge fade for walking sprites only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-20 bg-gradient-to-r from-[#F8F9FA] dark:from-[#09090B] to-transparent"
      />

      {/* Top Right Call Next Trigger */}
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 flex items-center justify-end">
        <button
          type="button"
          onClick={handleManualCallNext}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#09090B] hover:bg-[#18181B] dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-[#09090B] text-[11px] font-semibold shadow-sm transition-all cursor-pointer active:scale-95"
          title="Call next person in live queue preview"
        >
          <Volume2 className={`w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600 ${chimeActive ? 'animate-bounce' : ''}`} />
          <span>Call Next</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Layer 1: Calm Static Atmospheric Background Silhouettes (lifted gently behind the crowd; opacity untouched) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-16 bottom-0 sm:bottom-2 h-[260px] hidden sm:block overflow-hidden z-[1]"
        style={{
          transform: `translate3d(${-parallaxX * 1.1}px, 0, 0)`,
          transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {bgPeeps.map((bg) => (
          <img
            key={bg.url}
            src={bg.url}
            alt=""
            draggable={false}
            style={{
              left: `${bg.leftPct}%`,
              height: `${Math.round(170 * bg.scale)}px`,
            }}
            className="absolute bottom-0 w-auto object-contain object-bottom opacity-[0.11] dark:opacity-[0.13] grayscale dark:invert"
          />
        ))}
      </div>

      {/* Layer 2: Subtle bottom edge dissolve (keeps people crisp; hides only the division line) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:h-16 z-[15] bg-gradient-to-t from-[#F8F9FA] from-[4%] via-[#F8F9FA]/50 via-[45%] to-transparent dark:from-[#09090B] dark:from-[4%] dark:via-[#09090B]/50 dark:via-[45%] dark:to-transparent"
      />

      {/* Layer 3: Expanding Sonar Chime Wave from Counter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[120px] sm:bottom-[135px] right-[90px] sm:right-[150px] z-[5]"
      >
        <AnimatePresence>
          {(phase === 'calling' || chimeActive) && (
            <React.Fragment key={pulseKey}>
              {[0, 0.25].map((delay) => (
                <motion.span
                  key={delay}
                  initial={{ scale: 0.3, opacity: 0.7 }}
                  animate={{ scale: 4.2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, delay, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute -left-16 -top-16 w-32 h-32 rounded-full border-2 border-[#10B981]/60"
                />
              ))}
            </React.Fragment>
          )}
        </AnimatePresence>
      </div>

      {/* Layer 4: Ordered Live FIFO Queue Characters (grounded on the bottom division, below toolbar!) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-12 max-w-7xl mx-auto">
        {/* Dedicated Queue Lane (tucked slightly past bottom-0 so torsos sit right on the blurred division!) */}
        <div
          className="pointer-events-auto absolute left-2 sm:left-6 right-[158px] sm:right-[220px] lg:right-[240px] -bottom-[36px] sm:-bottom-[44px] h-full z-10"
          style={{
            transform: `translate3d(${parallaxX * 0.65}px, 0, 0)`,
            transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Subtle Horizontal Flow Guide Line */}
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute left-[4%] right-[2%] bottom-[88px] h-[1px] border-t border-dashed border-zinc-300/80 dark:border-white/10"
          />

          <AnimatePresence initial={false}>
            {queue.map((guest, idx) => {
              const isFront = idx === 0;
              const isCalling = isFront && phase === 'calling';
              const isServed = isFront && phase === 'served';
              const isHovered = hoveredId === guest.id;
              const waitMins = idx * guest.venue.avgMin;

              // Show all 5 on lg+, 4 on sm/md, 2 on tiny mobile (clean spacing!)
              const visibilityCls =
                idx >= 4
                  ? 'hidden lg:flex'
                  : idx === 3
                  ? 'hidden md:flex'
                  : idx === 2
                  ? 'hidden sm:flex'
                  : 'flex';

              return (
                <motion.div
                  key={guest.id}
                  layout
                  initial={{ opacity: 0, x: -70, scale: 0.92 }}
                  animate={{
                    opacity: isServed ? 0.3 : 1 - idx * 0.08,
                    x: isServed ? 48 : 0,
                    y: isCalling ? -10 : 0,
                    scale: isCalling ? 1.05 : isFront ? 1.02 : Math.max(0.84, 1 - idx * 0.04),
                  }}
                  exit={{ opacity: 0, x: 90, scale: 0.9 }}
                  transition={{
                    layout: { type: 'spring', stiffness: 260, damping: 28 },
                    opacity: { duration: 0.35 },
                    x: { type: 'spring', stiffness: 260, damping: 26 },
                    y: { type: 'spring', stiffness: 360, damping: 22 },
                    scale: { type: 'spring', stiffness: 320, damping: 24 },
                  }}
                  onMouseEnter={() => setHoveredId(guest.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{
                    right: slotRightPct(idx),
                    zIndex: 20 - idx,
                  }}
                  className={`${visibilityCls} absolute bottom-0 flex-col items-center cursor-default max-sm:!right-auto ${
                    idx === 0 ? 'max-sm:!left-[50%]' : 'max-sm:!left-[2%]'
                  }`}
                >
                {/* Safe 2D Floating Ticket Pill (Zero rotateX squash bug!) */}
                <motion.div
                  initial={false}
                  animate={{
                    y: isCalling ? -6 : isHovered ? -4 : 0,
                    scale: isCalling ? 1.06 : isHovered ? 1.04 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                  className={`relative mb-2 px-2.5 py-1 rounded-full border font-mono text-[10.5px] font-semibold tracking-wide whitespace-nowrap shadow-sm flex items-center gap-1.5 transition-colors duration-200 ${
                    isServed
                      ? 'bg-[#10B981] text-[#09090B] border-emerald-400'
                      : isCalling
                      ? 'bg-[#FF5A1F] text-white border-[#FF7A47] shadow-glow-orange'
                      : 'bg-white dark:bg-[#18181B] text-[#09090B] dark:text-zinc-100 border-zinc-200 dark:border-white/15'
                  }`}
                >
                  {isServed ? (
                    <>
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>SERVED</span>
                    </>
                  ) : isCalling ? (
                    <>
                      <LiveSignalDot color="emerald" size="sm" className="scale-75" />
                      <span>{guest.ticket} · NOW</span>
                    </>
                  ) : (
                    <>
                      <span className="text-zinc-400 dark:text-zinc-500">#{idx + 1}</span>
                      <span>{guest.ticket}</span>
                      {(isHovered || idx === 1) && (
                        <span className="hidden sm:inline text-zinc-400 dark:text-zinc-500 font-normal">
                          · ~{waitMins}m
                        </span>
                      )}
                    </>
                  )}

                  {/* Speech bubble pointer dot */}
                  <span
                    className={`w-2 h-2 rotate-45 absolute left-1/2 -bottom-[4.5px] -translate-x-1/2 border-r border-b transition-colors duration-200 ${
                      isServed
                        ? 'bg-[#10B981] border-emerald-400'
                        : isCalling
                        ? 'bg-[#FF5A1F] border-[#FF7A47]'
                        : 'bg-white dark:bg-[#18181B] border-zinc-200 dark:border-white/15'
                    }`}
                  />
                </motion.div>

                {/* Floor-Grounded Open Peeps Character */}
                <div className="relative flex items-end justify-center">
                  {/* Soft floor glow ring under active person */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-1 w-24 h-4 rounded-full blur-md transition-opacity duration-300 ${
                      isCalling
                        ? 'bg-[#FF5A1F]/45 opacity-100'
                        : isServed
                        ? 'bg-[#10B981]/50 opacity-100'
                        : 'bg-emerald-500/20 opacity-0'
                    }`}
                  />

                  {/* Emerald checkmark badge when served */}
                  <AnimatePresence>
                    {isServed && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                        className="absolute right-3 top-3 w-7 h-7 rounded-full bg-[#10B981] text-[#09090B] flex items-center justify-center shadow-lg border-2 border-white dark:border-[#09090B] z-10"
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.img
                    src={guest.peepUrl}
                    alt=""
                    draggable={false}
                    decoding="async"
                    animate={
                      isCalling
                        ? { y: [0, -8, 0] }
                        : { y: [0, -2.5, 0] }
                    }
                    transition={{
                      duration: isCalling ? 0.65 : 2.8 + (idx % 3) * 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className={`h-[185px] sm:h-[220px] w-auto object-contain object-bottom transition-transform duration-300 ${
                      isCalling
                        ? 'dark:invert-[0.96] drop-shadow-[0_0_14px_rgba(255,90,31,0.42)]'
                        : isServed
                        ? 'dark:invert-[0.96] drop-shadow-[0_0_14px_rgba(16,185,129,0.45)]'
                        : 'dark:invert-[0.94]'
                    }`}
                  />
                </div>
              </motion.div>
            );
          })}
          </AnimatePresence>
        </div>

        {/* Right-Anchored Service Counter Kiosk (grounded low, clean shadow that won't clip at the bottom!) */}
        <div className="pointer-events-auto absolute right-3 sm:right-6 lg:right-8 bottom-3 sm:bottom-5 z-30 flex flex-col items-end">
          <motion.button
            type="button"
            onClick={handleManualCallNext}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative w-[142px] sm:w-[196px] rounded-3xl bg-[#09090B] dark:bg-[#141418] text-white border border-white/10 dark:border-white/15 p-3.5 sm:p-5 shadow-[0_8px_28px_-10px_rgba(16,185,129,0.22)] text-left cursor-pointer"
          >
            {/* Top active emerald accent strip */}
            <div
              className={`absolute inset-x-4 top-0 h-[2px] rounded-b-full transition-colors duration-300 ${
                phase === 'calling' ? 'bg-[#FF5A1F]' : 'bg-[#10B981]'
              }`}
            />

            <div className="flex items-center justify-between gap-2 mb-3">
              <KuefyLogoMark
                size="sm"
                className="!bg-white/10 [&>span:not(:nth-child(3))]:!bg-white"
              />
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[9px] font-mono uppercase tracking-wider text-emerald-400">
                <LiveSignalDot color={phase === 'calling' ? 'orange' : 'emerald'} size="sm" className="scale-[0.7]" />
                {phase === 'calling' ? 'Call' : 'Open'}
              </span>
            </div>

            <div className="text-[9.5px] font-mono uppercase tracking-[0.16em] text-zinc-400">
              Now Serving
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={frontGuest?.ticket}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className={`font-mono text-2xl sm:text-4xl font-bold tabular-nums tracking-tight mt-0.5 ${
                  phase === 'calling' ? 'text-[#FF8A5E]' : 'text-white'
                }`}
              >
                {frontGuest?.ticket}
              </motion.div>
            </AnimatePresence>

            <div className="mt-2 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                Served
              </span>
              <span className="text-white font-bold tabular-nums">{servedCount}</span>
            </div>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default QueueCrowdView;
