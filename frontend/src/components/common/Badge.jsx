import React from 'react';
import { LiveSignalDot } from '../ui/kuefy-primitives';

export const Badge = ({ status, text, size = 'md', className = '' }) => {
  const normalized = (status || text || '').toUpperCase();

  const styles = {
    OPEN: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
    CLOSED: 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10',
    WAITING: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
    CALLED: 'bg-[#FF5A1F]/10 text-[#C2410C] dark:text-[#FF7A47] border-[#FF5A1F]/30 font-semibold',
    SERVING: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35 font-semibold',
    COMPLETED: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    CANCELLED: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25',
    NO_SHOW: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10',
    ACTIVE: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
    INACTIVE: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10',
    DEFAULT: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10',
  };

  const dotColor =
    normalized === 'OPEN' || normalized === 'COMPLETED' || normalized === 'ACTIVE' || normalized === 'SERVING'
      ? 'emerald'
      : normalized === 'CALLED'
      ? 'orange'
      : normalized === 'WAITING'
      ? 'amber'
      : normalized === 'CANCELLED'
      ? 'rose'
      : 'zinc';

  const shouldPulse = normalized === 'OPEN' || normalized === 'CALLED' || normalized === 'SERVING';

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-0.5 text-[11px]',
    lg: 'px-3.5 py-1 text-xs font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono font-semibold uppercase tracking-wider whitespace-nowrap ${
        styles[normalized] || styles.DEFAULT
      } ${sizes[size] || sizes.md} ${className}`}
    >
      <LiveSignalDot color={dotColor} size="sm" pulse={shouldPulse} className="scale-[0.8]" />
      {text || normalized.replace('_', ' ')}
    </span>
  );
};
