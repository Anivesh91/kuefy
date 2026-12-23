import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { SpotlightCard } from '../ui/kuefy-primitives';
import { PlayCircle, ToggleLeft, ToggleRight } from 'lucide-react';

export const ServiceQueueCard = ({ item, onToggleQueue, loadingToggle }) => {
  const { service, status, waitingCount, currentTicket, completedToday } = item;
  const isOpen = status === 'OPEN';

  return (
    <SpotlightCard className="p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="px-2.5 py-1 font-mono text-xs font-bold bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] rounded-lg shrink-0">
              {service.ticketPrefix}
            </span>
            <h3 className="text-base font-semibold tracking-tight text-[#09090B] dark:text-white truncate">
              {service.name}
            </h3>
          </div>
          <Badge status={isOpen ? 'OPEN' : 'CLOSED'} size="sm" />
        </div>

        {service.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
            {service.description}
          </p>
        )}

        <div className="grid grid-cols-3 gap-2 p-3.5 bg-zinc-50 dark:bg-white/[0.03] rounded-2xl border border-zinc-200/70 dark:border-white/[0.07] text-center my-5">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wider text-zinc-500">Waiting</div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#09090B] dark:text-white mt-0.5">
              {waitingCount}
            </div>
          </div>
          <div className="border-x border-zinc-200/70 dark:border-white/[0.08]">
            <div className="text-[9px] font-mono uppercase tracking-wider text-zinc-500">Serving</div>
            <div className="text-sm font-mono font-bold text-[#FF5A1F] mt-1 truncate">
              {currentTicket ? currentTicket.ticketNumber : '—'}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wider text-zinc-500">Served</div>
            <div className="text-lg font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
              {completedToday || 0}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-zinc-100 dark:border-white/[0.06]">
        <button
          onClick={() => onToggleQueue(service._id, isOpen)}
          disabled={loadingToggle === service._id}
          className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
            isOpen
              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 hover:bg-rose-500/15'
              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20'
          }`}
        >
          {isOpen ? (
            <>
              <ToggleRight className="w-4 h-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <ToggleLeft className="w-4 h-4" />
              <span>Open</span>
            </>
          )}
        </button>

        <Link
          to={`/organization/queues/${service._id}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#09090B] hover:bg-[#18181B] dark:bg-white dark:hover:bg-zinc-100 dark:text-[#09090B] rounded-xl transition-all active:scale-[0.98]"
        >
          <PlayCircle className="w-3.5 h-3.5" />
          <span>Operator Desk</span>
        </Link>
      </div>
    </SpotlightCard>
  );
};
