import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { KuefyLogoMark, LiveSignalDot, BlurFade } from '../ui/kuefy-primitives';
import { ArrowUpRight, ArrowUp } from 'lucide-react';

const WORDMARK_LETTERS = ['K', 'u', 'e', 'f', 'y'];

const InteractiveFooterWordmark = () => {
  const ref = useRef(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      aria-hidden="true"
      className="relative w-full overflow-hidden flex justify-center pt-2 -mb-[0.14em] select-none cursor-default"
    >
      {/* Base Layer: Faded Architectural Letters with Replayable Scroll Reveal */}
      <div
        ref={ref}
        className="relative flex items-baseline font-bold tracking-[-0.06em] leading-[0.84] text-[24vw] sm:text-[21vw] lg:text-[250px]"
      >
        {WORDMARK_LETTERS.map((ch, idx) => (
          <motion.span
            key={ch}
            initial={{ y: 42, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{
              duration: 0.65,
              delay: idx * 0.055,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="bg-gradient-to-b from-zinc-900/20 via-zinc-900/10 to-transparent dark:from-white/15 dark:via-white/5 dark:to-transparent bg-clip-text text-transparent"
          >
            {ch}
          </motion.span>
        ))}

        {/* Interactive Cursor Spotlight Layer: Lights up letters in vivid emerald */}
        <div
          style={{
            opacity: spot.active ? 1 : 0,
            WebkitMaskImage: `radial-gradient(240px circle at ${spot.x}px ${spot.y}px, #000 0%, transparent 72%)`,
            maskImage: `radial-gradient(240px circle at ${spot.x}px ${spot.y}px, #000 0%, transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0 flex items-baseline transition-opacity duration-300"
        >
          {WORDMARK_LETTERS.map((ch) => (
            <span
              key={`glow-${ch}`}
              className="bg-gradient-to-b from-[#10B981] via-emerald-400/75 to-emerald-500/20 dark:from-[#34D399] dark:via-[#10B981]/75 dark:to-transparent bg-clip-text text-transparent"
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Footer = () => {
  const location = useLocation();

  const isAuthOrTicketPage =
    location.pathname === '/organization/login' ||
    location.pathname === '/organization/register' ||
    location.pathname.startsWith('/customer/tickets/');

  if (isAuthOrTicketPage) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative w-full overflow-hidden border-t border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0B0B0D] mt-auto transition-colors duration-200">
      {/* Animated Traveling Border Beam along Top Horizontal Line */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] overflow-hidden z-20">
        <motion.div
          animate={{ x: ['-100%', '300%'] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
          className="h-full w-[35%] bg-gradient-to-r from-transparent via-[#10B981] to-transparent"
          style={{
            boxShadow: '0 0 14px 1px rgba(16, 185, 129, 0.6)',
          }}
        />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] overflow-hidden z-20">
        <motion.div
          animate={{ x: ['460%', '-100%'] }}
          transition={{ duration: 6.5, delay: 1.5, repeat: Infinity, ease: 'linear' }}
          className="h-full w-[22%] bg-gradient-to-r from-transparent via-[#FF5A1F]/80 to-transparent"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-2">
        {/* Top Links Grid */}
        <BlurFade className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-zinc-200/70 dark:border-white/[0.06]">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <KuefyLogoMark size="md" />
              <span className="font-bold text-lg tracking-[-0.03em] text-[#09090B] dark:text-white">
                Kuefy
              </span>
            </Link>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
              Simple virtual queues for clinics, salons, labs, and service desks — less lobby waiting, more time for what matters.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-700 dark:text-emerald-400">
              <LiveSignalDot color="emerald" size="sm" />
              <span>All queues live &amp; running</span>
            </div>
          </div>

          <div className="md:col-span-2 md:col-start-7 space-y-3">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Customers
            </div>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link to="/customer" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Find a Queue
                </Link>
              </li>
              <li>
                <Link to="/customer/organizations" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Business Directory
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Businesses
            </div>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link
                  to="/organization/login"
                  className="hover:text-[#09090B] dark:hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  Owner Portal <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/organization/register" className="hover:text-[#09090B] dark:hover:text-white transition-colors">
                  Register Venue
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Why Kuefy
            </div>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>No app needed</li>
              <li>First-come, first-served</li>
              <li>Instant sound alert</li>
            </ul>
          </div>
        </BlurFade>

        {/* Utility Row */}
        <div className="py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span>&copy; {new Date().getFullYear()} Kuefy. Built for effortless waiting.</span>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200/80 dark:bg-white/5 dark:hover:bg-white/10 border border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 font-medium transition-colors cursor-pointer"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Oversized Brand Wordmark */}
      <InteractiveFooterWordmark />
    </footer>
  );
};

export default Footer;
