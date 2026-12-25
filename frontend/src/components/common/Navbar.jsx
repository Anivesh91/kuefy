import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import { KuefyLogoMark } from '../ui/kuefy-primitives';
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
  const menuRef = useRef(null);
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [mobileOpen]);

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

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4 pointer-events-none">
      <div ref={menuRef} className="relative mx-auto max-w-7xl">
        {/* Clean Floating Island Bar (open & calm at top, frosted glass pill on scroll) */}
        <div
          className={`pointer-events-auto relative h-12 sm:h-14 flex items-center justify-between gap-2 rounded-full transition-all duration-300 ease-out ${
            scrolled
              ? 'px-2.5 sm:px-3.5 bg-white/75 dark:bg-[#0B0B0E]/75 backdrop-blur-xl border border-zinc-200/80 dark:border-white/[0.1] shadow-[0_8px_30px_-12px_rgba(9,9,11,0.14)] dark:shadow-[0_12px_36px_-12px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.08)]'
              : 'px-1 sm:px-2 bg-transparent border border-transparent'
          }`}
        >
          {/* Left: Minimal Brand Mark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 pl-1 group shrink-0"
            title={!isConnected ? 'Reconnecting to live updates...' : 'Kuefy Home'}
          >
            <KuefyLogoMark
              size="sm"
              className="sm:w-8 sm:h-8 sm:rounded-xl group-hover:scale-105 transition-transform duration-200"
            />
            <span className="font-semibold text-[15px] sm:text-[16px] tracking-[-0.03em] text-[#09090B] dark:text-white">
              Kuefy
            </span>
            {!isConnected && (
              <span
                aria-label="Reconnecting"
                className="hidden md:inline-block h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse"
              />
            )}
          </Link>

          {/* Center: Floating Minimal Pill Nav (Dayos / Linear style) */}
          <nav
            aria-label="Primary"
            onMouseLeave={() => setHoveredPath(null)}
            className={`hidden md:flex items-center gap-0.5 p-1 rounded-full transition-all duration-300 ${
              scrolled
                ? 'bg-transparent border border-transparent'
                : 'bg-white/65 dark:bg-[#111114]/65 backdrop-blur-xl border border-zinc-200/75 dark:border-white/[0.09] shadow-[0_6px_24px_-12px_rgba(9,9,11,0.12)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]'
            }`}
          >
            {NAV_LINKS.map((link) => {
              const active = isActiveLink(link.to);
              const showPill = hoveredPath ? hoveredPath === link.to : active;

              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onMouseEnter={() => setHoveredPath(link.to)}
                  className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors duration-150 ${
                    showPill
                      ? 'text-[#09090B] dark:text-white'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white'
                  }`}
                >
                  {showPill && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className={`absolute inset-0 rounded-full ${
                        scrolled
                          ? 'bg-zinc-900/[0.07] dark:bg-white/[0.11]'
                          : 'bg-[#09090B]/[0.07] dark:bg-white/[0.12]'
                      }`}
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {active && (
                      <span className="h-1 w-1 rounded-full bg-[#10B981]" />
                    )}
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Clean Actions (Theme + Primary CTA + Mobile Toggle) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-900/[0.06] dark:hover:bg-white/[0.09] transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-[15px] h-[15px] text-amber-400" /> : <Moon className="w-[15px] h-[15px]" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-1">
                <Link
                  to="/organization/dashboard"
                  onClick={() => setMobileOpen(false)}
                  aria-label={user?.name ? `${user.name} — Dashboard` : 'Dashboard'}
                  className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3.5 text-xs font-semibold rounded-full bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] hover:opacity-90 active:scale-[0.97] transition-all shrink-0"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {user?.name || 'Dashboard'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log Out"
                  title="Log Out"
                  className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/organization/login"
                className="group inline-flex items-center gap-1.5 h-8 sm:h-9 px-3.5 sm:px-4 text-xs font-semibold text-white bg-[#09090B] dark:bg-white dark:text-[#09090B] rounded-full hover:opacity-90 active:scale-[0.97] transition-all shrink-0"
              >
                <span className="sm:hidden">Login</span>
                <span className="hidden sm:inline">Owner Portal</span>
                <ArrowRight className="w-3.5 h-3.5 hidden sm:inline group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              ref={toggleBtnRef}
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-900/[0.06] dark:hover:bg-white/[0.09] transition-colors cursor-pointer shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -90, opacity: 0, scale: 0.8 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex"
                  >
                    <X className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={{ rotate: 90, opacity: 0, scale: 0.8 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -90, opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex"
                  >
                    <Menu className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Compact Right-Aligned Mobile Popover right under the 3-line toggle */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav-menu"
              initial={{ opacity: 0, y: -10, scale: 0.94 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{
                opacity: 0,
                y: -8,
                scale: 0.94,
                transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
              }}
              className="pointer-events-auto md:hidden absolute right-0 top-full mt-2 w-52 origin-top-right z-50 rounded-2xl bg-white/95 dark:bg-[#111114]/95 backdrop-blur-xl border border-zinc-200/80 dark:border-white/10 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.22)] p-1.5 space-y-0.5"
            >
              {NAV_LINKS.map((link) => {
                const active = isActiveLink(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                      active
                        ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
                        : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />}
                  </Link>
                );
              })}
              {isAuthenticated && (
                <div className="pt-1 mt-1 border-t border-zinc-200/70 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-[13px] font-medium cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
