import React from 'react';
import { Users } from 'lucide-react';
import { Badge } from '../common/Badge';

export const WaitingCustomerList = ({ waitingTickets, avgServiceTime = 10 }) => {
  if (!waitingTickets || waitingTickets.length === 0) {
    return (
      <div className="bg-white dark:bg-[#111114] rounded-3xl p-10 border border-zinc-200/80 dark:border-white/[0.08] shadow-card text-center">
        <div className="w-11 h-11 rounded-2xl bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400">
          <Users className="w-5 h-5" />
        </div>
        <h4 className="text-base font-semibold text-[#09090B] dark:text-white">No Guests Waiting</h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
          When guests join online, they’ll show up here in exact order.
        </p>
      </div>
    );
  }

  const formatTime = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-white dark:bg-[#111114] rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] shadow-card overflow-hidden">
      <div className="px-6 py-4 border-b border-zinc-100 dark:border-white/[0.07] flex items-center justify-between bg-zinc-50/70 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
            Waiting Queue ({waitingTickets.length})
          </h3>
        </div>
        <span className="text-[10px] font-mono uppercase font-semibold tracking-wider text-zinc-500">
          First Come, First Served
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-50/60 dark:bg-white/[0.02] text-[10px] font-mono uppercase tracking-wider text-zinc-500 border-b border-zinc-100 dark:border-white/[0.06]">
            <tr>
              <th className="px-6 py-3.5">Rank</th>
              <th className="px-6 py-3.5">Ticket</th>
              <th className="px-6 py-3.5">Guest</th>
              <th className="px-6 py-3.5">Phone</th>
              <th className="px-6 py-3.5">Joined</th>
              <th className="px-6 py-3.5">Est. Wait</th>
              <th className="px-6 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
            {waitingTickets.map((t, index) => {
              const estWait = index * avgServiceTime;
              const isNext = index === 0;
              return (
                <tr
                  key={t._id}
                  className={`transition-colors hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] ${
                    isNext ? 'bg-emerald-500/[0.05]' : ''
                  }`}
                >
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-mono text-[11px] font-bold ${
                        isNext
                          ? 'bg-[#10B981] text-[#09090B]'
                          : 'bg-zinc-100 dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono font-bold text-sm text-[#09090B] dark:text-white">
                      {t.ticketNumber}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-[#09090B] dark:text-white">
                    {t.customerName}
                  </td>
                  <td className="px-6 py-4 font-mono text-zinc-500 dark:text-zinc-400">
                    {t.customerPhone}
                  </td>
                  <td className="px-6 py-4 font-mono text-zinc-500 dark:text-zinc-400">
                    {formatTime(t.joinedAt)}
                  </td>
                  <td className="px-6 py-4 font-mono">
                    {isNext ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        Next in line
                      </span>
                    ) : (
                      <span className="text-zinc-500 dark:text-zinc-400">~{estWait}m</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <Badge status={t.status} size="sm" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
