import React from 'react';

export const LoadingSkeleton = ({ lines = 3, className = '', text = '' }) => {
  return (
    <div className={`w-full space-y-4 ${className}`}>
      {text && (
        <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          {text}
        </div>
      )}
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className="h-14 rounded-2xl bg-gradient-to-r from-zinc-200/70 via-zinc-100 to-zinc-200/70 dark:from-zinc-800/70 dark:via-zinc-800/40 dark:to-zinc-800/70 animate-pulse border border-zinc-200/40 dark:border-white/[0.05]"
            style={{ width: idx === lines - 1 ? '72%' : '100%' }}
          />
        ))}
      </div>
    </div>
  );
};

export default LoadingSkeleton;
