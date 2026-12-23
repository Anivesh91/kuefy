import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  onClick,
  ...props
}) => {
  const baseStyles =
    'relative overflow-hidden inline-flex items-center justify-center font-semibold tracking-tight rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-900 dark:focus:ring-white dark:focus:ring-offset-[#09090B] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]';

  const variants = {
    primary:
      'bg-[#09090B] hover:bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:hover:bg-white dark:text-[#09090B] shadow-sm',
    emerald:
      'bg-[#10B981] hover:bg-[#059669] text-[#09090B] shadow-sm',
    secondary:
      'bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 text-[#09090B] dark:text-zinc-100 border border-zinc-200/80 dark:border-white/10',
    success:
      'bg-[#10B981] hover:bg-[#059669] text-[#09090B] font-bold shadow-sm',
    danger:
      'bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus:ring-rose-500',
    outline:
      'bg-transparent hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-[#09090B] dark:text-zinc-100 border border-zinc-300 dark:border-white/15',
    ghost:
      'bg-transparent hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-zinc-600 dark:text-zinc-300',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-sm sm:text-base gap-2.5',
    xl: 'px-8 py-3.5 text-base gap-3',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        sizes[size] || sizes.md
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
};
