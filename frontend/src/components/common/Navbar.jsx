import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import { KuefyLogoMark, LiveSignalDot } from '../ui/kuefy-primitives';
import { LayoutDashboard, LogOut, ArrowRight, Sun, Moon, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Find a Queue', to: '/customer' },
  { label: 'Directory', to: '/customer/organizations' },
];

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isConnected } = useSocket();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hoveredPath, setHoveredPath] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isAuthOrTicketPage =
    location.pathname === '/organization/login' ||
    location.pathname === '/organization/register' ||
    location.pathname.startsWith('/customer/tickets/');

  if (isAuthOrTicketPage) return null;

  const isActiveLink = (to) => {
    if (to === '/') return location.pathname === '/';
    if (to === '/customer') return location.pathname === '/customer';
    return location.pathname.startsWith(to);
  };

  const ticketMaskStyle = {
    WebkitMaskImage:
      'radial-gradient(circle 9px at 0 50%, transparent 0, transparent 9px, #000 9.5px), radial-gradient(circle 9px at 100% 50%, transparent 0, transparent 9px, #000 9.5px)',
    WebkitMaskComposite: 'source-in',
    maskImage:
      'radial-gradient(circle 9px at 0 50%, transparent 0, transparent 9px, #000 9.5px), radial-gradient(circle 9px at 100% 50%, transparent 0, transparent 9px, #000 9.5px)',
    maskComposite: 'intersect',
  };

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 lg:px-8 pt-2.5 pb-1 pointer-events-none">
      {/* Ticket-Shaped Translucent Navbar (true transparent side notches + stub perforations) */}
      <div className="pointer-events-auto relative mx-auto max-w-7xl rounded-xl overflow-hidden transition-all duration-300">
        {/* Masked frosted-glass background surface */}
        <div
          aria-hidden="true"
          style={ticketMaskStyle}
          className={`absolute inset-0 rounded-xl transition-all duration-300 ${
            scrolled
              ? 'bg-white/80 dark:bg-[#111114]/75 backdrop-blur-xl shadow-glass dark:shadow-glass-dark'
              : 'bg-white/35 dark:bg-[#111114]/40 backdrop-blur-md'
          }`}
        />

        {/* Crisp Ticket Border Outline (masked smoothly at side notches + semicircle arcs) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-xl border transition-colors duration-300 ${
            scrolled
              ? 'border-zinc-300/90 dark:border-white/15'
              : 'border-zinc-300/60 dark:border-white/10'
          }`}
          style={ticketMaskStyle}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -left-[9px] w-[18px] h-[18px] rounded-full border transition-colors duration-300 ${
            scrolled
              ? 'border-zinc-300/90 dark:border-white/15'
              : 'border-zinc-300/60 dark:border-white/10'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -right-[9px] w-[18px] h-[18px] rounded-full border transition-colors duration-300 ${
            scrolled
              ? 'border-zinc-300/90 dark:border-white/15'
              : 'border-zinc-300/60 dark:border-white/10'
          }`}
        />

        <div className="relative z-10 px-5 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left Stub: Brand Mark */}
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <KuefyLogoMark size="md" className="group-hover:scale-105 transition-transform duration-200" />
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[16px] tracking-[-0.03em] text-[#09090B] dark:text-white">
                  Kuefy
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                  <LiveSignalDot color="emerald" size="sm" className="scale-75" />
                  Live
                </span>
              </div>
            </Link>
            {/* Dashed ticket perforation divider */}
            <span
              aria-hidden="true"
              className="hidden md:block h-7 border-l border-dashed border-zinc-300/90 dark:border-white/15"
            />
          </div>

          {/* Center: Morphing Pill Navigation Links */}
          <nav
            onMouseLeave={() => setHoveredPath(null)}
            className="hidden md:flex items-center gap-0.5 p-1 rounded-full bg-zinc-900/[0.03] dark:bg-white/[0.04] border border-zinc-200/40 dark:border-white/[0.05]"
          >
            {NAV_LINKS.map((link) => {
              const active = isActiveLink(link.to);
              const showPill = hoveredPath ? hoveredPath === link.to : active;

              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onMouseEnter={() => setHoveredPath(link.to)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 ${
                    active || hoveredPath === link.to
                      ? 'text-[#09090B] dark:text-white'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {showPill && (
                    <motion.span
                      layoutId="nav-morph-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white dark:bg-white/10 shadow-[0_1px_4px_rgba(0,0,0,0.06)] dark:shadow-none border border-zinc-200/60 dark:border-white/10"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Stub: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Dashed ticket perforation divider */}
            <span
              aria-hidden="true"
              className="hidden md:block h-7 mr-2 border-l border-dashed border-zinc-300/90 dark:border-white/15"
            />
            {/* Connection status indicator */}
            <div
              title={isConnected ? 'Real-time updates active' : 'Connecting...'}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900/[0.03] dark:bg-white/[0.05] border border-zinc-200/50 dark:border-white/[0.07] text-[11px] font-mono text-zinc-600 dark:text-zinc-300"
            >
              <LiveSignalDot color={isConnected ? 'emerald' : 'amber'} size="sm" />
              <span className="hidden lg:inline">{isConnected ? 'Synced' : 'Syncing'}</span>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-900/[0.06] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to="/organization/dashboard"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] hover:opacity-90 transition-opacity"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="max-w-[110px] truncate">{user?.name || 'Dashboard'}</span>
                </Link>
                <button
                  onClick={logout}
                  title="Log Out"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/organization/login"
                className="group relative overflow-hidden hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#09090B] dark:bg-[#FAFAFA] dark:text-[#09090B] rounded-lg transition-all duration-200 hover:opacity-90 active:scale-[0.97]"
              >
                <span>Owner Portal</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-900/[0.06] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto md:hidden mx-auto max-w-6xl mt-2 rounded-3xl bg-white/90 dark:bg-[#111114]/90 backdrop-blur-2xl border border-zinc-200/80 dark:border-white/10 shadow-xl p-3 space-y-1"
          >
            {NAV_LINKS.map((link) => {
              const active = isActiveLink(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`block px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-zinc-200/70 dark:border-white/10 flex flex-col gap-1.5">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/organization/dashboard"
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#10B981] text-[#09090B] text-sm font-semibold"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>{user?.name || 'Dashboard'}</span>
                  </Link>
                  <button
                    onClick={logout}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-sm font-medium cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/organization/login"
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-sm font-semibold"
                >
                  <span>Owner Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
