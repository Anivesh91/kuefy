import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { KuefyLogoMark, LiveSignalDot } from '../ui/kuefy-primitives';
import { ArrowUpRight, ArrowUp } from 'lucide-react';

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
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-2">
        {/* Top Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-zinc-200/70 dark:border-white/[0.06]">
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
        </div>

        {/* Utility Row (SaaSFrame style copyright + theme pill + scroll top) */}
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

      {/* Oversized Faded Brand Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none w-full overflow-hidden flex justify-center leading-none -mb-[0.14em]"
      >
        <span className="font-bold tracking-[-0.06em] leading-[0.84] text-[24vw] sm:text-[21vw] lg:text-[240px] bg-gradient-to-b from-zinc-900/20 via-zinc-900/10 to-transparent dark:from-white/15 dark:via-white/5 dark:to-transparent bg-clip-text text-transparent">
          Kuefy
        </span>
      </div>
    </footer>
  );
};

export default Footer;
