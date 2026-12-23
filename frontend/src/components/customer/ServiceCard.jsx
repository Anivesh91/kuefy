import React from 'react';
import { Clock, Users, ArrowRight } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { SpotlightCard } from '../ui/kuefy-primitives';

export const ServiceCard = ({ service, onJoinClick }) => {
  const queue = service.queue || { status: 'CLOSED' };
  const isOpen = queue.status === 'OPEN';
  const waitingCount = service.waitingCount || 0;
  const avgTime = service.averageServiceTime || 10;
  const estimatedWait = waitingCount * avgTime;

  return (
    <SpotlightCard className="p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] rounded-lg shrink-0">
              {service.ticketPrefix}
            </span>
            <h4 className="text-base font-semibold tracking-tight text-[#09090B] dark:text-white truncate">
              {service.name}
            </h4>
          </div>
          <Badge status={isOpen ? 'OPEN' : 'CLOSED'} size="sm" />
        </div>

        {service.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
            {service.description}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2.5 my-5">
          <div className="p-3.5 bg-zinc-50 dark:bg-white/[0.03] rounded-xl border border-zinc-200/70 dark:border-white/[0.07]">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Users className="w-3 h-3 text-emerald-500" />
              Waiting
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#09090B] dark:text-white mt-1">
              {waitingCount}
            </div>
          </div>

          <div className="p-3.5 bg-zinc-50 dark:bg-white/[0.03] rounded-xl border border-zinc-200/70 dark:border-white/[0.07]">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Clock className="w-3 h-3 text-[#FF5A1F]" />
              Est. Wait
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#09090B] dark:text-white mt-1">
              {waitingCount > 0 ? `${estimatedWait}m` : '0m'}
            </div>
          </div>
        </div>
      </div>

      {isOpen ? (
        <Button
          variant="primary"
          className="w-full justify-between"
          onClick={() => onJoinClick(service)}
        >
          <span>Join This Queue</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      ) : (
        <Button variant="secondary" disabled className="w-full opacity-60">
          Queue Currently Closed
        </Button>
      )}
    </SpotlightCard>
  );
};
