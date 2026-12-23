import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Layers, Building2, ExternalLink } from 'lucide-react';
import { LiveSignalDot } from '../ui/kuefy-primitives';

export const Sidebar = ({ organization }) => {
  const navItems = [
    { label: 'Command Center', path: '/organization/dashboard', icon: LayoutDashboard },
    { label: 'Services & Queues', path: '/organization/services', icon: Layers },
    { label: 'Organization Profile', path: '/organization/profile', icon: Building2 },
  ];

  return (
    <aside className="w-full md:w-64 bg-white/80 dark:bg-[#0D0D10] border-b md:border-b-0 md:border-r border-zinc-200/80 dark:border-white/[0.08] md:min-h-[calc(100vh-5rem)] p-4 sm:p-5 flex flex-col justify-between gap-4 shrink-0 transition-colors duration-200">
      <div className="space-y-5">
        {organization && (
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.08]">
            <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Active Venue
            </div>
            <div className="text-sm font-semibold text-[#09090B] dark:text-white truncate mt-1">
              {organization.name}
            </div>
            {organization.slug && (
              <a
                href={`/customer/organizations/${organization.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline mt-2"
              >
                <span>Open Storefront</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        <nav className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.06] hover:text-[#09090B] dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="hidden md:flex items-center gap-2.5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
        <LiveSignalDot color="emerald" size="sm" />
        <div>
          <div className="text-[11px] font-mono font-semibold">Live Dispatch Active</div>
          <div className="text-[10px] opacity-80">Live updates turned on</div>
        </div>
      </div>
    </aside>
  );
};
