import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { KuefyLogoMark, LiveSignalDot } from '../ui/kuefy-primitives';
import { ArrowUpRight } from 'lucide-react';

export const Footer = () => {
  const location = useLocation();

  const isAuthOrTicketPage =
    location.pathname === '/organization/login' ||
    location.pathname === '/organization/register' ||
    location.pathname.startsWith('/customer/tickets/');

  if (isAuthOrTicketPage) return null;

  return (
    <footer className="w-full border-t border-zinc-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#0B0B0D] mt-auto transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-zinc-200/70 dark:border-white/[0.06]">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <KuefyLogoMark size="md" />
              <span className="font-bold text-lg tracking-[-0.03em] text-[#09090B] dark:text-white">
                Kuefy
              </span>
            </Link>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
              Real-time virtual queue infrastructure for modern clinics, salons, diagnostic centers, and service desks.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-700 dark:text-emerald-400">
              <LiveSignalDot color="emerald" size="sm" />
              <span>All queue relays operational</span>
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
                <Link to="/organization/login" className="hover:text-[#09090B] dark:hover:text-white transition-colors inline-flex items-center gap-1">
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
              Platform
            </div>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>Zero app install</li>
              <li>FIFO live sync</li>
              <li>Web audio chime</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-500">
          <span>&copy; {new Date().getFullYear()} Kuefy. Built for effortless waiting.</span>
          <span className="font-mono text-[11px]">REAL-TIME · WEBSOCKET · ZERO-APP</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
