import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';

/* -------------------------------------------------------------------------- */
/* Kuefy Live Brand Mark (Geometric K Monogram + Pulsing Signal Beacon)       */
/* -------------------------------------------------------------------------- */
export const KuefyLogoMark = ({ size = 'md', tone = 'auto', className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const stemClipId = `kuefy-stem-${uid}`;
  const armClipId = `kuefy-arm-${uid}`;
  const dims =
    size === 'sm'
      ? 'w-7 h-7 rounded-lg'
      : size === 'lg'
      ? 'w-10 h-10 rounded-xl'
      : 'w-8 h-8 rounded-xl';

  const isDarkSurface = tone === 'dark';
  const tileBg = isDarkSurface
    ? 'bg-white/10'
    : 'bg-[#09090B] dark:bg-[#FAFAFA]';
  const fgClass = isDarkSurface
    ? 'text-white'
    : 'text-white dark:text-[#09090B]';

  return (
    <div
      className={`relative ${dims} ${tileBg} ${fgClass} flex items-center justify-center shadow-sm shrink-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="w-full h-full"
      >
        <defs>
          <clipPath id={stemClipId}>
            <rect x="17" y="16" width="7" height="32" rx="3.5" />
          </clipPath>
          <clipPath id={armClipId}>
            <path d="M25 32 L38 17.5 C39.5 15.8 42.5 16.8 42.5 19 L42.5 21 C42.5 22 42 23 41.2 23.8 L29 36.5 Z" />
          </clipPath>
        </defs>

        {/* K vertical stem with ascending queue flow pill inside */}
        <rect x="17" y="16" width="7" height="32" rx="3.5" fill="currentColor" opacity="0.88" />
        <g clipPath={`url(#${stemClipId})`}>
          <rect
            x="17"
            y="48"
            width="7"
            height="13"
            rx="3.5"
            fill="#10B981"
            className="kuefy-k-stem-flow"
          />
        </g>

        {/* Lower diagonal leg (steady anchor) */}
        <path
          d="M27.5 31 L41.5 44.8 C42.8 46.1 42.5 48.2 40.8 48.8 L39.2 49 C37.8 49 36.8 48.5 35.8 47.5 L23.5 35 Z"
          fill="currentColor"
          className="kuefy-k-leg"
        />

        {/* Upper emerald arm with sliding "next turn" token streak */}
        <path
          d="M25 32 L38 17.5 C39.5 15.8 42.5 16.8 42.5 19 L42.5 21 C42.5 22 42 23 41.2 23.8 L29 36.5 Z"
          fill="#10B981"
        />
        <g clipPath={`url(#${armClipId})`}>
          <circle
            cx="24"
            cy="35"
            r="6.5"
            fill="#A7F3D0"
            className="kuefy-k-arm-token"
          />
        </g>

        {/* Stepping ticket dot travelling from upper arm into the live beacon */}
        <circle cx="42" cy="19" r="3" fill="#34D399" className="kuefy-k-hop" />

        {/* Live pulsing signal beacon (fires as each token arrives) */}
        <circle cx="48" cy="16" r="7" fill="#10B981" className="kuefy-k-halo" />
        <circle cx="48" cy="16" r="4.5" fill="#10B981" className="kuefy-k-beacon" />
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Live Signal Dot (Airport-grade status indicator)                           */
/* -------------------------------------------------------------------------- */
export const LiveSignalDot = ({ color = 'emerald', size = 'sm', pulse = true, className = '' }) => {
  const palette = {
    emerald: { core: 'bg-[#10B981]', ring: 'bg-[#10B981]' },
    orange: { core: 'bg-[#FF5A1F]', ring: 'bg-[#FF5A1F]' },
    amber: { core: 'bg-amber-500', ring: 'bg-amber-500' },
    zinc: { core: 'bg-zinc-400', ring: 'bg-zinc-400' },
    rose: { core: 'bg-rose-500', ring: 'bg-rose-500' },
  };
  const sz = size === 'md' ? 'h-2.5 w-2.5' : 'h-2 w-2';
  const c = palette[color] || palette.emerald;

  return (
    <span className={`relative inline-flex shrink-0 ${sz} ${className}`}>
      {pulse && (
        <span className={`absolute inline-flex h-full w-full rounded-full ${c.ring} opacity-75 animate-pulse-ring`} />
      )}
      <span className={`relative inline-flex rounded-full ${sz} ${c.core}`} />
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* ShimmerButton (inspired by Magic UI / 21st.dev @dillionverma)              */
/* -------------------------------------------------------------------------- */
export const ShimmerButton = ({
  children,
  className = '',
  variant = 'dark',
  type = 'button',
  onClick,
  disabled = false,
  ...props
}) => {
  const base =
    variant === 'emerald'
      ? 'bg-[#10B981] text-[#09090B] hover:bg-[#34D399] shadow-glow-emerald'
      : 'bg-[#09090B] text-white hover:bg-[#18181B] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-white shadow-[0_8px_24px_-6px_rgba(9,9,11,0.35)] dark:shadow-[0_8px_28px_-6px_rgba(255,255,255,0.22)]';

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={{ scale: disabled ? 1 : 1.015 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold tracking-tight transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${base} ${className}`}
      {...props}
    >
      {/* Moving light shimmer sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 dark:via-[#10B981]/30 to-transparent group-hover:animate-shimmer-sweep"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
};

/* -------------------------------------------------------------------------- */
/* BorderBeamContainer (inspired by Hyperiux Vault / Magic UI Border Beam)    */
/* -------------------------------------------------------------------------- */
export const BorderBeamContainer = ({
  children,
  className = '',
  innerClassName = '',
  radius = 'rounded-3xl',
  subtle = false,
  duration = 6,
}) => {
  return (
    <div className={`relative p-[1px] overflow-hidden ${radius} ${className}`}>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[100%] animate-border-beam-spin ${
          subtle ? 'border-beam-conic-subtle opacity-65' : 'border-beam-conic opacity-90'
        }`}
        style={{ animationDuration: `${duration}s` }}
      />
      <div className={`relative h-full w-full ${radius} ${innerClassName}`}>{children}</div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SpotlightCard (inspired by @ibelick Motion Primitives on 21st.dev)         */
/* -------------------------------------------------------------------------- */
export const SpotlightCard = ({ children, className = '', spotlightColor = 'rgba(16, 185, 129, 0.12)', onClick }) => {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`group relative overflow-hidden rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] shadow-card hover:shadow-card-hover transition-all duration-300 ${className}`}
    >
      {/* Dynamic cursor-tracking spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* BlurFade (replayable footer-style smooth slide + fade reveal on scroll)    */
/* -------------------------------------------------------------------------- */
export const BlurFade = ({
  children,
  delay = 0,
  duration = 0.42,
  yOffset = 24,
  once = false,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 'some' }}
      transition={{ duration, delay: Math.min(delay, 0.16), ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* AnimatedCounter (inspired by Vasnev.art Analytics Bento)                   */
/* -------------------------------------------------------------------------- */
export const AnimatedCounter = ({ value = 0, prefix = '', suffix = '', duration = 0.9, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const numeric = Number(value) || 0;
    const controls = animate(0, numeric, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, inView, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* InfiniteMarquee (seamless horizontal marquee, pause on hover)              */
/* -------------------------------------------------------------------------- */
export const InfiniteMarquee = ({ items = [], speed = '30s', className = '' }) => {
  return (
    <div className={`relative w-full overflow-hidden mask-fade-x group ${className}`}>
      <div
        className="flex w-max items-center animate-marquee group-hover:[animation-play-state:paused]"
        style={{ animationDuration: speed }}
      >
        {[0, 1].map((groupIdx) => (
          <div
            key={groupIdx}
            aria-hidden={groupIdx === 1}
            className="flex shrink-0 items-center gap-4 pr-4"
          >
            {items.map((item, idx) => (
              <div key={`${groupIdx}-${idx}`} className="shrink-0">
                {item}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* InteractiveWaitChart (pure SVG live chart, inspired by Vasnev.art Bento)   */
/* -------------------------------------------------------------------------- */
const CHART_DATA = [
  { label: '9a', wait: 8, served: 14 },
  { label: '10a', wait: 16, served: 22 },
  { label: '11a', wait: 24, served: 31 },
  { label: '12p', wait: 19, served: 28 },
  { label: '1p', wait: 11, served: 18 },
  { label: '2p', wait: 14, served: 25 },
  { label: '3p', wait: 22, served: 34 },
  { label: '4p', wait: 17, served: 29 },
  { label: '5p', wait: 9, served: 20 },
  { label: '6p', wait: 6, served: 12 },
];

export const InteractiveWaitChart = ({ compact = false }) => {
  const [hoveredIdx, setHoveredIdx] = useState(2);
  const maxVal = 36;
  const active = CHART_DATA[hoveredIdx] || CHART_DATA[0];

  return (
    <div className="w-full">
      {/* Live tooltip header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {active.label} traffic snapshot
          </div>
          <div className="flex items-baseline gap-2.5 mt-0.5">
            <span className="text-2xl font-bold tracking-tight tabular-nums text-[#09090B] dark:text-white">
              {active.served}
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              served · ~{active.wait}m avg wait
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm bg-[#10B981]" />
            Served
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm bg-[#FF5A1F]" />
            Wait
          </span>
        </div>
      </div>

      {/* Pure animated bar chart */}
      <div className={`grid grid-cols-10 gap-1.5 sm:gap-2 items-end ${compact ? 'h-28' : 'h-36'}`}>
        {CHART_DATA.map((d, idx) => {
          const isActive = idx === hoveredIdx;
          const servedPct = Math.round((d.served / maxVal) * 100);
          const waitPct = Math.round((d.wait / maxVal) * 100);

          return (
            <button
              key={d.label}
              type="button"
              aria-label={`${d.label}: ${d.served} served, approximately ${d.wait} minutes average wait`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onClick={() => setHoveredIdx(idx)}
              className="group relative flex flex-col items-center justify-end h-full gap-1 focus:outline-none cursor-pointer"
            >
              <div className="w-full h-full flex items-end justify-center gap-[3px]">
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: false, amount: 'some' }}
                  transition={{ duration: 0.55, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: `${servedPct}%`, transformOrigin: 'bottom' }}
                  className={`w-1/2 rounded-t-md transition-colors duration-200 ${
                    isActive
                      ? 'bg-[#10B981]'
                      : 'bg-zinc-200 dark:bg-zinc-800 group-hover:bg-[#10B981]/60'
                  }`}
                />
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: false, amount: 'some' }}
                  transition={{ duration: 0.55, delay: idx * 0.03 + 0.06, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: `${waitPct}%`, transformOrigin: 'bottom' }}
                  className={`w-1/2 rounded-t-md transition-colors duration-200 ${
                    isActive
                      ? 'bg-[#FF5A1F]'
                      : 'bg-zinc-300/80 dark:bg-zinc-700 group-hover:bg-[#FF5A1F]/60'
                  }`}
                />
              </div>
              <span
                className={`text-[10px] font-mono transition-colors ${
                  idx % 2 !== 0 ? 'invisible sm:visible' : ''
                } ${
                  isActive
                    ? 'text-[#09090B] dark:text-white font-semibold'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {d.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
