import React, { useState, useEffect } from 'react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { BorderBeamContainer, ShimmerButton, LiveSignalDot } from '../ui/kuefy-primitives';
import {
  PhoneCall,
  BellRing,
  Play,
  CheckCircle2,
  UserX,
  ToggleLeft,
  ToggleRight,
  User,
  Clock,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

const RECALL_COOLDOWN_SECONDS = 10;

export const QueueControlPanel = ({
  service,
  queue,
  currentTicket,
  waitingCount,
  onToggleQueue,
  onResetSequence,
  onCallNext,
  onRecall,
  onStartServing,
  onComplete,
  onNoShow,
  recallFeedback,
  actionLoading,
}) => {
  const isOpen = queue?.status === 'OPEN';
  const hasActiveCurrent = currentTicket && ['CALLED', 'SERVING'].includes(currentTicket.status);
  const isCalled = currentTicket && currentTicket.status === 'CALLED';
  const isServing = currentTicket && currentTicket.status === 'SERVING';
  const callCount = Math.max(currentTicket?.callCount || 1, 1);

  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (!isCalled || !currentTicket?.calledAt) {
      setCooldownLeft(0);
      return;
    }

    const computeRemaining = () => {
      const elapsedMs = Date.now() - new Date(currentTicket.calledAt).getTime();
      if (Number.isNaN(elapsedMs)) return 0;
      const remaining = Math.ceil((RECALL_COOLDOWN_SECONDS * 1000 - elapsedMs) / 1000);
      return Math.max(0, remaining);
    };

    setCooldownLeft(computeRemaining());
    const timer = setInterval(() => {
      const next = computeRemaining();
      setCooldownLeft(next);
      if (next === 0) clearInterval(timer);
    }, 500);

    return () => clearInterval(timer);
  }, [isCalled, currentTicket?._id, currentTicket?.calledAt]);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#111114] rounded-3xl p-6 border border-zinc-200/80 dark:border-white/[0.08] shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono px-2.5 py-1 bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] text-xs font-bold rounded-lg">
              {service.ticketPrefix}
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#09090B] dark:text-white">
              {service.name}
            </h2>
            <Badge status={isOpen ? 'OPEN' : 'CLOSED'} size="md" />
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">
            {isOpen
              ? 'Accepting new virtual tickets in real time.'
              : 'Queue paused. Existing guests can still be processed.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            loading={actionLoading === 'resetSequence'}
            onClick={onResetSequence}
            title={`Reset ticket counter to #${service?.ticketPrefix || 'A'}-001`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset (#{service?.ticketPrefix || 'A'}-001)</span>
          </Button>

          <Button
            variant={isOpen ? 'danger' : 'emerald'}
            size="sm"
            loading={actionLoading === 'toggleQueue'}
            onClick={onToggleQueue}
          >
            {isOpen ? (
              <>
                <ToggleRight className="w-4 h-4" />
                <span>Pause Queue</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-4 h-4" />
                <span>Open Queue</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Current Active Station */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111114] rounded-3xl p-6 sm:p-7 border border-zinc-200/80 dark:border-white/[0.08] shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100 dark:border-white/[0.07]">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Active Station
              </span>
              {currentTicket ? (
                <Badge status={currentTicket.status} size="md" />
              ) : (
                <span className="text-xs font-mono text-zinc-400">IDLE</span>
              )}
            </div>

            {hasActiveCurrent ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.08]">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Ticket Number
                    </div>
                    <div className="font-mono text-5xl font-bold tracking-[-0.04em] tabular-nums text-[#09090B] dark:text-white mt-1">
                      {currentTicket.ticketNumber}
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Customer
                    </div>
                    <div className="text-base font-bold text-[#09090B] dark:text-white mt-0.5">
                      {currentTicket.customerName}
                    </div>
                    <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {currentTicket.customerPhone}
                    </div>
                  </div>
                </div>

                {isCalled && (
                  <div className="space-y-2.5">
                    <div className="p-3.5 rounded-xl bg-[#FF5A1F]/10 border border-[#FF5A1F]/25 text-[#C2410C] dark:text-[#FF7A47] text-xs flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>
                          Customer <strong>CALLED</strong>
                          {callCount > 1 ? ` (${callCount}×)` : ''}.{' '}
                          {currentTicket.hasPushSubscription
                            ? 'Live chime & push alert ready.'
                            : 'Live chime sent (push alerts off on guest device).'}
                        </span>
                      </div>
                      {callCount > 1 && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/30">
                          Recalled {callCount}×
                        </span>
                      )}
                    </div>

                    {recallFeedback && (
                      <div
                        className={`px-3.5 py-2 rounded-xl text-[11px] font-medium border ${
                          recallFeedback.type === 'error'
                            ? 'bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-400'
                            : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {recallFeedback.message}
                      </div>
                    )}
                  </div>
                )}

                {isServing && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2.5">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>
                      Currently <strong>SERVING</strong>. Mark complete when finished.
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400">
                  <User className="w-6 h-6" />
                </div>
                <div className="text-base font-semibold text-[#09090B] dark:text-white">
                  Counter is free
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Use the Queue Dispatcher to call the next waiting guest.
                </p>
              </div>
            )}
          </div>

          <div className="pt-5 mt-5 border-t border-zinc-100 dark:border-white/[0.07] flex flex-wrap gap-2.5">
            {isCalled && (
              <>
                <Button
                  variant="emerald"
                  className="flex-1"
                  loading={actionLoading === 'startServing'}
                  onClick={() => onStartServing(currentTicket._id)}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Serving</span>
                </Button>
                <Button
                  variant="outline"
                  disabled={cooldownLeft > 0}
                  loading={actionLoading === 'recall'}
                  onClick={() => onRecall(currentTicket._id)}
                  title={
                    cooldownLeft > 0
                      ? `Wait ${cooldownLeft}s before calling again`
                      : 'Ring the customer again (replays chime & resends push notification)'
                  }
                >
                  <BellRing className="w-4 h-4" />
                  <span>{cooldownLeft > 0 ? `Call Again (${cooldownLeft}s)` : 'Call Again'}</span>
                </Button>
                <Button
                  variant="danger"
                  loading={actionLoading === 'markNoShow'}
                  onClick={() => onNoShow(currentTicket._id)}
                >
                  <UserX className="w-4 h-4" />
                  <span>No Show</span>
                </Button>
              </>
            )}

            {isServing && (
              <Button
                variant="emerald"
                size="lg"
                className="w-full"
                loading={actionLoading === 'complete'}
                onClick={() => onComplete(currentTicket._id)}
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Mark Completed & Ready for Next</span>
              </Button>
            )}

            {!hasActiveCurrent && (
              <div className="w-full text-center text-[11px] font-mono text-zinc-400">
                READY TO CALL NEXT GUEST
              </div>
            )}
          </div>
        </div>

        {/* High-Contrast Dark Dispatcher Card with Border Beam */}
        <BorderBeamContainer
          duration={7}
          radius="rounded-3xl"
          className="lg:col-span-5 shadow-card-hover"
          innerClassName="bg-[#09090B] text-white p-6 sm:p-7 flex flex-col justify-between overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-emerald-500/20 blur-3xl"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                <LiveSignalDot color="emerald" size="sm" />
                Queue Dispatcher
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-white/10 text-white border border-white/15">
                {waitingCount} Waiting
              </span>
            </div>

            <div className="py-8 text-center">
              <div className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                Waiting in Line
              </div>
              <div className="font-mono text-7xl font-bold tabular-nums text-white mt-2">
                {waitingCount}
              </div>
              <div className="text-xs font-mono text-emerald-400 mt-2">
                ~{waitingCount * (service.averageServiceTime || 10)} min remaining load
              </div>
            </div>

            {hasActiveCurrent && (
              <div className="p-3 mb-4 rounded-xl bg-white/[0.06] border border-white/10 text-zinc-300 text-xs text-center">
                Finish or mark current ticket before calling next.
              </div>
            )}
          </div>

          <div className="relative z-10">
            <ShimmerButton
              variant="emerald"
              disabled={hasActiveCurrent || waitingCount === 0 || actionLoading === 'callNext'}
              onClick={onCallNext}
              className="w-full !rounded-2xl !py-4 !text-sm"
            >
              <PhoneCall className="w-4 h-4" />
              <span>
                {actionLoading === 'callNext' ? 'Calling...' : 'Call Next Customer'}
              </span>
            </ShimmerButton>
          </div>
        </BorderBeamContainer>
      </div>
    </div>
  );
};
