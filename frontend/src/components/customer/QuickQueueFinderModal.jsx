import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  MapPin,
  ArrowUpRight,
  ArrowRight,
  Layers,
  Loader2,
  Stethoscope,
  Scissors,
  FlaskConical,
  Wrench,
  Briefcase,
  Sparkles,
  Compass,
  Plus,
} from 'lucide-react';
import { orgApi } from '../../api/orgApi';
import { CATEGORY_LABELS } from '../../constants/categories';
import { LiveSignalDot } from '../ui/kuefy-primitives';

const QUICK_CATEGORIES = [
  { id: 'ALL', label: 'All', icon: Sparkles },
  { id: 'HOSPITAL_CLINIC', label: 'Clinics', icon: Stethoscope },
  { id: 'SALON_BARBER', label: 'Salons', icon: Scissors },
  { id: 'DIAGNOSTIC_CENTER', label: 'Labs', icon: FlaskConical },
  { id: 'REPAIR_SERVICE_CENTER', label: 'Repair', icon: Wrench },
  { id: 'CONSULTATION_CENTER', label: 'Consult', icon: Briefcase },
];

const CATEGORY_ICONS = {
  HOSPITAL_CLINIC: Stethoscope,
  SALON_BARBER: Scissors,
  DIAGNOSTIC_CENTER: FlaskConical,
  REPAIR_SERVICE_CENTER: Wrench,
  CONSULTATION_CENTER: Briefcase,
};

const Kbd = ({ children }) => (
  <kbd className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-md border border-zinc-200/90 dark:border-white/[0.1] bg-zinc-100/90 dark:bg-white/[0.06] font-mono text-[9.5px] font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)] dark:shadow-[inset_0_-1px_0_rgba(0,0,0,0.45)]">
    {children}
  </kbd>
);

export const QuickQueueFinderModal = ({ isOpen, onClose, initialQuery = '' }) => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const requestIdRef = useRef(0);

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('ALL');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  // Sync initial query, focus smoothly, lock background scroll (pauses Lenis cleanly)
  useEffect(() => {
    if (!isOpen) return undefined;

    setQuery(initialQuery);
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, initialQuery]);

  // Debounced live search using orgApi (same backend as /customer)
  useEffect(() => {
    if (!isOpen) return undefined;

    const currentReqId = ++requestIdRef.current;
    const delay = query.trim() ? 220 : 0;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (query.trim()) params.search = query.trim();
        if (category !== 'ALL') params.category = category;

        const res = await orgApi.search(params);
        if (requestIdRef.current !== currentReqId) return;

        const orgs = res?.data?.organizations || [];
        setResults(orgs.slice(0, 6));
        setActiveIndex(0);
      } catch (err) {
        if (requestIdRef.current !== currentReqId) return;
        setError('Could not load queues right now. Please try again.');
        setResults([]);
      } finally {
        if (requestIdRef.current === currentReqId) {
          setLoading(false);
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [isOpen, query, category]);

  const openOrganization = useCallback(
    (org) => {
      if (!org?.slug) return;
      onClose();
      navigate(`/customer/organizations/${org.slug}`);
    },
    [navigate, onClose]
  );

  const openRoute = useCallback(
    (path) => {
      onClose();
      navigate(path);
    },
    [navigate, onClose]
  );

  const openFullDirectory = useCallback(() => {
    if (query.trim()) {
      openRoute(`/customer/organizations?search=${encodeURIComponent(query.trim())}`);
    } else {
      openRoute('/customer');
    }
  }, [openRoute, query]);

  // Keyboard navigation: ↑ ↓ Enter Esc
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        openOrganization(results[activeIndex]);
      } else if (e.key === 'Enter' && query.trim() && results.length === 0 && !loading) {
        e.preventDefault();
        openFullDirectory();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, loading, query, onClose, openOrganization, openFullDirectory]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick queue search"
          className="fixed inset-0 z-50 flex items-start justify-center px-3 sm:px-6 pt-[7vh] sm:pt-[11vh]"
        >
          {/* Deep Frosted Spotlight Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/35 dark:bg-black/70 backdrop-blur-lg"
          />

          {/* Glass Spotlight Palette (Raycast / Arc / Linear v2 craft) */}
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
            className="relative z-10 w-full max-w-[600px] rounded-[24px] sm:rounded-[28px] overflow-hidden bg-white/92 dark:bg-[#0C0C10]/88 backdrop-blur-2xl border border-zinc-200/80 dark:border-white/[0.11] shadow-[0_32px_90px_-24px_rgba(9,9,11,0.32),inset_0_1px_0_0_rgba(255,255,255,0.9)] dark:shadow-[0_36px_110px_-20px_rgba(0,0,0,0.88),inset_0_1px_0_0_rgba(255,255,255,0.12)]"
          >
            {/* Subtle top ambient emerald light wash (pure zero-cost radial gradient) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[180px] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent)] dark:bg-[radial-gradient(closest-side,rgba(16,185,129,0.22),transparent)]"
            />
            {/* Hairline specular emerald rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#10B981]/80 to-transparent"
            />

            {/* Search Header */}
            <div className="relative flex items-center gap-3 px-4 sm:px-5 h-16">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200 ${
                  loading
                    ? 'bg-[#10B981]/15 text-[#10B981]'
                    : 'bg-zinc-900/[0.04] dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-300'
                }`}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </div>

              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search clinics, salons, labs, or city..."
                className="flex-1 min-w-0 bg-transparent text-[16px] sm:text-[15.5px] font-medium tracking-[-0.01em] text-[#09090B] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 placeholder:font-normal focus:outline-none"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-900/[0.06] dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="hidden sm:inline-flex hover:opacity-80 transition-opacity cursor-pointer"
              >
                <Kbd>ESC</Kbd>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="sm:hidden w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-900/[0.06] dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pill Category Rail with Icons */}
            <div className="relative flex items-center gap-1 px-4 sm:px-5 pb-3.5 overflow-x-auto no-scrollbar border-b border-zinc-200/55 dark:border-white/[0.06]">
              {QUICK_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'text-[#09090B] dark:text-white'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="quick-finder-cat-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-zinc-900/[0.07] dark:bg-white/[0.11] border border-zinc-300/60 dark:border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                      />
                    )}
                    <Icon
                      className={`relative z-10 w-3 h-3 ${
                        active ? 'text-[#10B981]' : 'opacity-70'
                      }`}
                    />
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Results List */}
            <div
              data-lenis-prevent
              className="relative max-h-[52vh] sm:max-h-[340px] overflow-y-auto p-2.5 sm:p-3"
            >
              {loading && results.length === 0 ? (
                <div className="space-y-1.5">
                  {[0, 1, 2].map((s) => (
                    <div
                      key={s}
                      className="flex items-center gap-3 px-3 py-3 rounded-2xl bg-zinc-900/[0.03] dark:bg-white/[0.03]"
                    >
                      <div className="w-9 h-9 rounded-xl bg-zinc-200/70 dark:bg-white/[0.06] animate-pulse shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-36 rounded-full bg-zinc-200/70 dark:bg-white/[0.06] animate-pulse" />
                        <div className="h-2.5 w-24 rounded-full bg-zinc-200/50 dark:bg-white/[0.04] animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="py-9 px-4 text-center text-xs text-rose-500 dark:text-rose-400">
                  {error}
                </div>
              ) : results.length === 0 ? (
                <div className="py-8 px-4 flex flex-col items-center text-center">
                  {/* Soft ambient emerald glow behind minimal glass badge */}
                  <div className="relative mb-4">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.22),transparent)]"
                    />
                    <div className="relative w-12 h-12 rounded-2xl bg-zinc-100/90 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.1] flex items-center justify-center text-zinc-500 dark:text-zinc-300 shadow-sm">
                      <Search className="w-5 h-5" />
                    </div>
                  </div>

                  <p className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#09090B] dark:text-white">
                    {query.trim() ? `No queues for "${query.trim()}"` : 'No queues listed yet'}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs leading-relaxed">
                    {query.trim()
                      ? 'Try another spelling, pick a different category, or browse everything live.'
                      : 'Explore the full directory or list your own venue in under 2 minutes.'}
                  </p>

                  {/* Actionable Quick Jump Pills (never a dead-end empty modal!) */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => openRoute('/customer')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Open Directory</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openRoute('/organization/register')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-100 hover:bg-zinc-200/80 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-zinc-200/80 dark:border-white/[0.1] text-xs font-medium text-[#09090B] dark:text-zinc-200 active:scale-[0.97] transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#10B981]" />
                      <span>List Your Venue</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {results.map((org, idx) => {
                    const isActive = idx === activeIndex;
                    const openQueues = org.openQueuesCount || 0;
                    const totalServices =
                      org.servicesCount || (org.services ? org.services.length : 0);
                    const CatIcon = CATEGORY_ICONS[org.category] || Sparkles;

                    return (
                      <motion.button
                        key={org._id || org.slug}
                        type="button"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, delay: Math.min(idx * 0.025, 0.12) }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => openOrganization(org)}
                        className="relative w-full text-left flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl cursor-pointer group"
                      >
                        {/* Gliding active highlight pill (Linear/Raycast magic!) */}
                        {isActive && (
                          <motion.span
                            layoutId="quick-finder-active-row"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute inset-0 rounded-2xl bg-zinc-900/[0.055] dark:bg-white/[0.075] border border-zinc-200/60 dark:border-white/[0.08]"
                          />
                        )}

                        <div className="relative z-10 flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                              openQueues > 0
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-[#10B981]'
                                : 'bg-zinc-100 dark:bg-white/[0.05] border-zinc-200/70 dark:border-white/[0.08] text-zinc-400'
                            }`}
                          >
                            <CatIcon className="w-4 h-4" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-[#09090B] dark:text-white truncate">
                                {org.name}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-mono font-semibold border ${
                                  openQueues > 0
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                                    : 'bg-zinc-100 dark:bg-white/[0.04] border-zinc-200/70 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400'
                                }`}
                              >
                                <LiveSignalDot
                                  color={openQueues > 0 ? 'emerald' : 'zinc'}
                                  size="sm"
                                  pulse={openQueues > 0}
                                  className="scale-[0.65]"
                                />
                                {openQueues > 0 ? `${openQueues} live` : 'Paused'}
                              </span>
                            </div>

                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                              <span className="truncate">
                                {CATEGORY_LABELS[org.category] || org.category}
                              </span>
                              {org.city && (
                                <span className="inline-flex items-center gap-1 truncate">
                                  <span>·</span>
                                  <MapPin className="w-3 h-3 shrink-0 opacity-75" />
                                  <span className="truncate">{org.city}</span>
                                </span>
                              )}
                              <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10.5px] shrink-0">
                                <span>·</span>
                                <Layers className="w-3 h-3 opacity-75" />
                                {totalServices}
                              </span>
                            </div>
                          </div>
                        </div>

                        <ArrowUpRight
                          className={`relative z-10 w-4 h-4 shrink-0 transition-all duration-150 ${
                            isActive
                              ? 'text-[#10B981] translate-x-0.5 -translate-y-0.5'
                              : 'text-zinc-400 opacity-60'
                          }`}
                        />
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Whisper Footer Bar */}
            <div className="relative flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 border-t border-zinc-200/55 dark:border-white/[0.06] bg-zinc-50/50 dark:bg-white/[0.018] text-[11px] text-zinc-500 dark:text-zinc-400">
              <div className="hidden sm:flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  <span>move</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Kbd>↵</Kbd>
                  <span>open</span>
                </span>
              </div>

              <button
                type="button"
                onClick={openFullDirectory}
                className="ml-auto inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors cursor-pointer group"
              >
                <span>
                  {query.trim() ? `See all for "${query.trim()}"` : 'Browse all live queues'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
