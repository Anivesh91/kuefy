import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { ticketApi } from '../../api/ticketApi';
import { playChime as playTurnChime } from '../../utils/playChime';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import {
  BorderBeamContainer,
  LiveSignalDot,
  KuefyLogoMark,
} from '../../components/ui/kuefy-primitives';
import {
  Bell,
  BellRing,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Volume2,
  Share2,
  ArrowLeft,
  Sparkles,
  Check,
  Building2,
  Sun,
  Moon,
  Clock,
  Users,
  X,
} from 'lucide-react';
import {
  isPushSupported,
  getNotificationPermission,
  getPushUnsupportedReason,
  registerPushForTicket,
} from '../../utils/pushNotification';

export const TicketTrackerPage = () => {
  const { publicToken } = useParams();
  const { socket, isConnected, joinTicketRoom, leaveTicketRoom } = useSocket();
  const { isDark, toggleTheme } = useTheme();

  const [ticketData, setTicketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [audioFeedbackPlaying, setAudioFeedbackPlaying] = useState(false);
  const [pushStatus, setPushStatus] = useState('unsubscribed');
  const [pushLoading, setPushLoading] = useState(false);
  const [pushUnsupportedReason, setPushUnsupportedReason] = useState('');

  useEffect(() => {
    if (!isPushSupported()) {
      setPushStatus('unsupported');
      setPushUnsupportedReason(
        getPushUnsupportedReason() || 'Lock-screen alerts are unavailable in this browser.'
      );
      return;
    }
    setPushUnsupportedReason('');
    const perm = getNotificationPermission();
    if (perm === 'denied') {
      setPushStatus('blocked');
      return;
    }
    if (ticketData?.ticket?.hasPushSubscription) {
      setPushStatus('subscribed');
    } else {
      setPushStatus('unsubscribed');
    }
  }, [ticketData?.ticket?.hasPushSubscription]);

  const handleEnablePush = async () => {
    try {
      setPushLoading(true);
      await registerPushForTicket(publicToken);
      setPushStatus('subscribed');
      setTicketData((prev) =>
        prev?.ticket ? { ...prev, ticket: { ...prev.ticket, hasPushSubscription: true } } : prev
      );
    } catch (err) {
      console.warn('Push registration error:', err.message);
      if (getNotificationPermission() === 'denied') {
        setPushStatus('blocked');
      } else {
        alert(err.message || 'Could not enable lock-screen notifications.');
      }
    } finally {
      setPushLoading(false);
    }
  };

  const hasTriggeredChimeRef = useRef(false);
  const hasCelebratedRef = useRef(false);
  const lastCallCountRef = useRef(0);

  const playChime = useCallback(() => {
    if (playTurnChime({ volume: 0.3, duration: 0.8, delay: 0.15 })) {
      setAudioFeedbackPlaying(true);
      setTimeout(() => setAudioFeedbackPlaying(false), 1200);
    }
  }, []);

  const triggerCalledChime = useCallback(
    (force = false) => {
      if (force || !hasTriggeredChimeRef.current) {
        hasTriggeredChimeRef.current = true;
        playChime();
      }
    },
    [playChime]
  );

  const triggerCompletedCelebration = useCallback(() => {
    if (!hasCelebratedRef.current) {
      hasCelebratedRef.current = true;
      confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });
    }
  }, []);

  const fetchTicket = async () => {
    try {
      setError('');
      const res = await ticketApi.track(publicToken);
      const data = res?.data;
      setTicketData(data);

      if (data?.ticket?.status === 'CALLED') {
        const incomingCallCount = data.ticket.callCount || 1;
        const isNewCall = incomingCallCount > lastCallCountRef.current;
        if (lastCallCountRef.current === 0) {
          lastCallCountRef.current = incomingCallCount;
          triggerCalledChime();
        } else if (isNewCall) {
          lastCallCountRef.current = incomingCallCount;
          triggerCalledChime(true);
        }
      } else if (data?.ticket?.status === 'COMPLETED') triggerCompletedCelebration();

      return data;
    } catch (err) {
      setError(err.message || 'Failed to load ticket information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [publicToken]);

  useEffect(() => {
    if (!ticketData?.ticket?.id) return;
    const ticketId = ticketData.ticket.id;
    joinTicketRoom(publicToken, ticketId);

    if (!socket) return;

    const handlePositionUpdated = (data) => {
      setTicketData((prev) =>
        prev
          ? {
              ...prev,
              peopleAhead: data.peopleAhead,
              estimatedWaitMinutes: data.estimatedWaitMinutes,
            }
          : prev
      );
    };

    const handleCalled = (data) => {
      const incomingCallCount = data?.callCount || 1;
      const shouldForceReplay = Boolean(data?.isRecall) || incomingCallCount > lastCallCountRef.current;
      lastCallCountRef.current = Math.max(lastCallCountRef.current, incomingCallCount);
      triggerCalledChime(shouldForceReplay);
      fetchTicket();
    };
    const handleCompleted = () => {
      triggerCompletedCelebration();
      fetchTicket();
    };
    const handleRefresh = () => fetchTicket();

    socket.on('ticket:positionUpdated', handlePositionUpdated);
    socket.on('ticket:called', handleCalled);
    socket.on('ticket:serving', handleRefresh);
    socket.on('ticket:completed', handleCompleted);
    socket.on('ticket:cancelled', handleRefresh);
    socket.on('ticket:noShow', handleRefresh);
    socket.on('connect', handleRefresh);

    return () => {
      leaveTicketRoom(ticketId);
      socket.off('ticket:positionUpdated', handlePositionUpdated);
      socket.off('ticket:called', handleCalled);
      socket.off('ticket:serving', handleRefresh);
      socket.off('ticket:completed', handleCompleted);
      socket.off('ticket:cancelled', handleRefresh);
      socket.off('ticket:noShow', handleRefresh);
      socket.off('connect', handleRefresh);
    };
  }, [socket, ticketData?.ticket?.id, publicToken, triggerCalledChime, triggerCompletedCelebration]);

  const confirmCancelTicket = async () => {
    try {
      setCancelLoading(true);
      await ticketApi.cancel(publicToken);
      setShowCancelModal(false);
      await fetchTicket();
    } catch (err) {
      alert(err.message || 'Failed to cancel ticket.');
    } finally {
      setCancelLoading(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#F8F9FA] dark:bg-[#09090B] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#111114] rounded-3xl p-8 border border-zinc-200 dark:border-white/10">
          <LoadingSkeleton lines={4} text="Connecting live pass..." />
        </div>
      </div>
    );
  }

  if (error || !ticketData) {
    return (
      <div className="min-h-screen w-full bg-[#F8F9FA] dark:bg-[#09090B] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#111114] rounded-3xl p-8 sm:p-10 shadow-card text-center border border-zinc-200/80 dark:border-white/10">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#09090B] dark:text-white">
            Ticket Not Found
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
            {error || 'This ticket token is invalid, expired, or has concluded.'}
          </p>
          <Link
            to="/customer"
            className="mt-6 inline-flex items-center justify-center px-6 py-3 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] font-semibold text-xs rounded-full"
          >
            Find an Organization Queue
          </Link>
        </div>
      </div>
    );
  }

  const { ticket, service, organization, peopleAhead, estimatedWaitMinutes } = ticketData;
  const status = ticket.status;
  const orgBackUrl = organization?.slug ? `/customer/organizations/${organization.slug}` : '/customer';
  const isCalled = status === 'CALLED';
  const isServing = status === 'SERVING';
  const isCompleted = status === 'COMPLETED';
  const isClosed = status === 'CANCELLED' || status === 'NO_SHOW';

  const steps = ['Joined', 'Waiting', 'Called', 'Serving'];
  const activeStepIndex =
    status === 'CALLED' ? 2 : status === 'SERVING' || status === 'COMPLETED' ? 3 : isClosed ? 0 : 1;

  const progressPct =
    isCompleted ? 100 : isServing ? 92 : isCalled ? 75 : Math.max(22, 65 - Math.min(peopleAhead || 0, 8) * 5);

  const badgeTone = isCalled
    ? 'bg-[#FF5A1F]/15 text-[#FF5A1F] border-[#FF5A1F]/35'
    : isServing || isCompleted
    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/35'
    : isClosed
    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
    : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25';

  const dotColor = isCalled ? 'orange' : isServing || isCompleted ? 'emerald' : isClosed ? 'rose' : 'amber';

  return (
    <div className="relative min-h-screen w-full bg-[#F8F9FA] dark:bg-[#09090B] text-[#09090B] dark:text-white flex flex-col p-4 sm:p-6 overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid opacity-55"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[340px] rounded-full blur-3xl ${
          isCalled
            ? 'bg-[#FF5A1F]/20'
            : isServing || isCompleted
            ? 'bg-emerald-500/20'
            : 'bg-zinc-400/10 dark:bg-emerald-500/10'
        }`}
      />

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-lg mx-auto flex items-center justify-between py-2">
        <Link
          to={orgBackUrl}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="truncate max-w-[140px]">{organization?.name || 'Back'}</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 text-[11px] font-mono">
            <LiveSignalDot color={isConnected ? 'emerald' : 'amber'} size="sm" />
            <span>{isConnected ? 'Live' : 'Sync'}</span>
          </div>
          <button
            type="button"
            onClick={playChime}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 text-[11px] font-semibold cursor-pointer hover:border-emerald-500/40"
            title="Test audio chime"
          >
            <Volume2 className={`w-3.5 h-3.5 ${audioFeedbackPlaying ? 'text-emerald-500 animate-bounce' : ''}`} />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-8 h-8 rounded-full bg-white/80 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 flex items-center justify-center cursor-pointer"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main Digital Boarding Pass */}
      <main className="relative z-10 w-full max-w-lg mx-auto my-auto py-6 space-y-5">
        {/* Urgent Called Alert */}
        <AnimatePresence>
          {isCalled && (
            <motion.div
              key={`called-${ticket.callCount || 1}`}
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16 }}
              className="p-5 rounded-3xl bg-[#FF5A1F] text-white shadow-glow-orange flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/80">
                    {(ticket.callCount || 1) > 1
                      ? `Calling again (#${ticket.callCount}) — It’s your turn!`
                      : 'It’s your turn!'}
                  </div>
                  <div className="text-lg font-bold tracking-tight">Proceed to the counter</div>
                </div>
              </div>
              <button
                type="button"
                onClick={playChime}
                className="p-2.5 rounded-xl bg-white/20 hover:bg-white/30 cursor-pointer"
                aria-label="Replay turn chime"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Completed Celebration Banner */}
        <AnimatePresence>
          {isCompleted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-2 text-sm font-semibold"
            >
              <Sparkles className="w-4 h-4" />
              <span>Visit completed — thank you for using Kuefy!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Boarding Pass Card */}
        <BorderBeamContainer
          subtle={!isCalled && !isServing}
          duration={isCalled ? 3.5 : 8}
          radius="rounded-[32px]"
          className="shadow-card-hover"
          innerClassName="bg-white dark:bg-[#111114] overflow-hidden"
        >
          {/* Pass Header */}
          <div className="p-6 sm:p-8 pb-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <Building2 className="w-3.5 h-3.5" />
                  <span className="font-medium">{organization?.name || 'Kuefy Venue'}</span>
                </div>
                <div className="text-sm font-semibold text-[#09090B] dark:text-white mt-0.5">
                  {service?.name}
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider ${badgeTone}`}
              >
                <LiveSignalDot color={dotColor} size="sm" pulse={!isClosed && !isCompleted} className="scale-75" />
                {status.replace('_', ' ')}
              </span>
            </div>

            {/* Oversized Ticket Code */}
            <div className="py-8 text-center">
              <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-400">
                Your Virtual Pass
              </div>
              <motion.div
                key={ticket.ticketNumber}
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-2 text-6xl sm:text-7xl font-mono font-bold tracking-[-0.04em] tabular-nums text-[#09090B] dark:text-white"
              >
                {ticket.ticketNumber}
              </motion.div>
              {ticket.customerName && (
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                  Guest: <strong className="text-[#09090B] dark:text-white">{ticket.customerName}</strong>
                </div>
              )}
            </div>

            {/* Step Progress Rail */}
            <div className="space-y-2.5">
              <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-white/10 overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${
                    isCalled
                      ? 'bg-[#FF5A1F]'
                      : isClosed
                      ? 'bg-rose-500'
                      : 'bg-[#10B981]'
                  }`}
                />
              </div>
              <div className="grid grid-cols-4 text-center text-[10px] font-mono uppercase tracking-wider">
                {steps.map((s, idx) => (
                  <span
                    key={s}
                    className={
                      idx <= activeStepIndex
                        ? 'text-[#09090B] dark:text-white font-semibold'
                        : 'text-zinc-400 dark:text-zinc-600'
                    }
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Perforated Ticket Divider */}
          <div className="relative flex items-center">
            <div className="w-5 h-5 rounded-full bg-[#F8F9FA] dark:bg-[#09090B] -ml-2.5 border-r border-zinc-200 dark:border-white/10 shrink-0" />
            <div className="flex-1 border-t border-dashed border-zinc-200 dark:border-white/15" />
            <div className="w-5 h-5 rounded-full bg-[#F8F9FA] dark:bg-[#09090B] -mr-2.5 border-l border-zinc-200 dark:border-white/10 shrink-0" />
          </div>

          {/* Pass Bottom Metrics & Controls */}
          <div className="p-6 sm:p-8 pt-6 space-y-5">
            {!isClosed && !isCompleted && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.07] p-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                    <Users className="w-3.5 h-3.5 text-emerald-500" />
                    Ahead of you
                  </div>
                  <div className="text-3xl font-mono font-bold tabular-nums text-[#09090B] dark:text-white mt-1">
                    {isCalled || isServing ? 0 : peopleAhead ?? 0}
                  </div>
                </div>

                <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.07] p-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                    <Clock className="w-3.5 h-3.5 text-[#FF5A1F]" />
                    Est. Wait
                  </div>
                  <div className="text-3xl font-mono font-bold tabular-nums text-[#09090B] dark:text-white mt-1">
                    {isCalled || isServing ? 'Now' : `${estimatedWaitMinutes ?? 0}m`}
                  </div>
                </div>
              </div>
            )}

            {/* Push Notification Opt-in / Diagnostic Notice */}
            {!isClosed && !isCompleted && (
              pushStatus === 'unsupported' ? (
                <div className="w-full py-2.5 px-3.5 rounded-2xl border border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] leading-relaxed flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{pushUnsupportedReason}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleEnablePush}
                  disabled={pushStatus === 'subscribed' || pushStatus === 'blocked' || pushLoading}
                  className={`w-full py-3 px-4 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-default ${
                    pushStatus === 'subscribed'
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                      : pushStatus === 'blocked'
                      ? 'bg-zinc-100 dark:bg-white/[0.04] border-zinc-200 dark:border-white/10 text-zinc-500'
                      : 'bg-[#09090B] hover:bg-[#18181B] dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-[#09090B] border-transparent'
                  }`}
                >
                  {pushStatus === 'subscribed' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Lock-screen alerts enabled</span>
                    </>
                  ) : pushStatus === 'blocked' ? (
                    <>
                      <Bell className="w-4 h-4" />
                      <span>Notifications blocked in browser</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" />
                      <span>{pushLoading ? 'Enabling...' : 'Enable Lock-Screen Alert'}</span>
                    </>
                  )}
                </button>
              )
            )}

            {/* Action Row */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 dark:bg-white/[0.06] dark:hover:bg-white/10 text-xs font-semibold text-[#09090B] dark:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Link Copied' : 'Share Live Link'}</span>
              </button>

              {status === 'WAITING' && (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Leave</span>
                </button>
              )}
            </div>
          </div>
        </BorderBeamContainer>

        <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-zinc-400">
          <KuefyLogoMark size="sm" className="w-5 h-5 rounded-md" />
          <span>Powered by Kuefy Real-Time Dispatch</span>
        </div>
      </main>

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCancelModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 w-full max-w-sm bg-white dark:bg-[#111114] rounded-3xl p-6 border border-zinc-200 dark:border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-[#09090B] dark:text-white">Leave Queue?</h3>
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="p-1 rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-5">
                Are you sure you want to cancel ticket <strong className="font-mono text-[#09090B] dark:text-white">{ticket.ticketNumber}</strong>? You will lose your current spot in line.
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-100 dark:bg-white/[0.06] text-xs font-semibold cursor-pointer"
                >
                  Keep Spot
                </button>
                <button
                  type="button"
                  disabled={cancelLoading}
                  onClick={confirmCancelTicket}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {cancelLoading ? 'Cancelling...' : 'Yes, Cancel'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
