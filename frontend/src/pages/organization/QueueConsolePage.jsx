import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { queueApi } from '../../api/queueApi';
import { ticketApi } from '../../api/ticketApi';
import { orgApi } from '../../api/orgApi';
import { Sidebar } from '../../components/owner/Sidebar';
import { QueueControlPanel } from '../../components/owner/QueueControlPanel';
import { WaitingCustomerList } from '../../components/owner/WaitingCustomerList';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { QrStandeeModal } from '../../components/owner/QrStandeeModal';
import { BlurFade } from '../../components/ui/kuefy-primitives';
import { useSocket } from '../../context/SocketContext';
import { ArrowLeft, AlertCircle, QrCode } from 'lucide-react';

export const QueueConsolePage = () => {
  const { serviceId } = useParams();
  const { socket, joinServiceRoom, leaveServiceRoom } = useSocket();

  const [organization, setOrganization] = useState(null);
  const [service, setService] = useState(null);
  const [queue, setQueue] = useState(null);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [waitingTickets, setWaitingTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [recallFeedback, setRecallFeedback] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const fetchManageData = async () => {
    try {
      setError('');
      const [res, orgRes] = await Promise.all([
        queueApi.getManage(serviceId),
        orgApi.getMe(),
      ]);
      const data = res?.data;
      setService(data?.service || null);
      setQueue(data?.queue || null);
      setCurrentTicket(data?.currentTicket || null);
      setWaitingTickets(data?.waitingTickets || []);
      setOrganization(orgRes?.data?.organization || null);
    } catch (err) {
      setError(err.message || 'Failed to load queue console.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManageData();
    joinServiceRoom(serviceId);
    return () => leaveServiceRoom(serviceId);
  }, [serviceId]);

  useEffect(() => {
    if (!socket) return;
    const handleSync = (payload) => {
      if (!payload?.serviceId || payload.serviceId === serviceId) fetchManageData();
    };
    const events = [
      'queue:updated',
      'queue:statusChanged',
      'ticket:called',
      'ticket:serving',
      'ticket:completed',
      'ticket:cancelled',
      'ticket:noShow',
    ];
    events.forEach((evt) => socket.on(evt, handleSync));
    return () => events.forEach((evt) => socket.off(evt, handleSync));
  }, [socket, serviceId]);

  const handleToggleQueue = async () => {
    try {
      setActionLoading('toggleQueue');
      const isOpen = queue?.status === 'OPEN';
      if (isOpen) await queueApi.close(serviceId);
      else await queueApi.open(serviceId);
      await fetchManageData();
    } catch (err) {
      alert(err.message || 'Failed to toggle queue.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleResetSequence = async () => {
    const prefix = service?.ticketPrefix || 'A';
    const confirmMsg =
      `Reset the ticket sequence for ${service?.name || 'this service'} to #${prefix}-001?\n\n` +
      `• Existing completed records remain stored in history.\n` +
      `• The next guest receives ticket #${prefix}-001.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setActionLoading('resetSequence');
      await queueApi.resetSequence(serviceId);
      await fetchManageData();
    } catch (err) {
      alert(err.message || 'Failed to reset queue sequence.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCallNext = async () => {
    try {
      setActionLoading('callNext');
      setRecallFeedback(null);
      await queueApi.callNext(serviceId);
      await fetchManageData();
    } catch (err) {
      alert(err.message || 'Failed to call next customer.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRecall = async (ticketId) => {
    try {
      setActionLoading('recall');
      setRecallFeedback(null);
      const res = await ticketApi.recall(ticketId);
      const data = res?.data;
      setRecallFeedback({
        type: 'success',
        message: data?.pushSent
          ? `Reminder #${data.callCount} sent (live chime + lock-screen push).`
          : `Reminder #${data.callCount} sent (live chime only — push alerts not enabled on guest device).`,
      });
      await fetchManageData();
    } catch (err) {
      setRecallFeedback({
        type: 'error',
        message: err.message || 'Failed to recall customer.',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleStartServing = async (ticketId) => {
    try {
      setActionLoading('startServing');
      await ticketApi.start(ticketId);
      await fetchManageData();
    } catch (err) {
      alert(err.message || 'Failed to start serving ticket.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (ticketId) => {
    try {
      setActionLoading('complete');
      await ticketApi.complete(ticketId);
      await fetchManageData();
    } catch (err) {
      alert(err.message || 'Failed to complete ticket.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleNoShow = async (ticketId) => {
    if (!window.confirm('Mark this customer as NO SHOW?')) return;
    try {
      setActionLoading('markNoShow');
      await ticketApi.markNoShow(ticketId);
      await fetchManageData();
    } catch (err) {
      alert(err.message || 'Failed to mark ticket as no-show.');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col md:flex-row min-h-[calc(100vh-5rem)]">
        <div className="w-64 hidden md:block bg-white dark:bg-[#0D0D10] border-r border-zinc-200/80 dark:border-white/[0.08] p-5">
          <LoadingSkeleton lines={4} />
        </div>
        <div className="flex-1 p-8">
          <LoadingSkeleton lines={7} />
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-[#09090B] dark:text-white">Queue Not Found</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
          {error || 'Could not load service queue.'}
        </p>
        <Link
          to="/organization/dashboard"
          className="inline-flex mt-6 px-5 py-2.5 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold rounded-full"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-5rem)]">
      <Sidebar organization={organization} />

      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            to="/organization/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Command Center</span>
          </Link>

          {organization && (
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-[#111114] text-[#09090B] dark:text-white border border-zinc-200 dark:border-white/10 text-xs font-semibold rounded-full hover:border-zinc-400 transition-all cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-500" />
              <span>QR Standee</span>
            </button>
          )}
        </div>

        <div className="space-y-6">
          <BlurFade>
            <QueueControlPanel
              service={service}
              queue={queue}
              currentTicket={currentTicket}
              waitingCount={waitingTickets.length}
              onToggleQueue={handleToggleQueue}
              onResetSequence={handleResetSequence}
              onCallNext={handleCallNext}
              onRecall={handleRecall}
              onStartServing={handleStartServing}
              onComplete={handleComplete}
              onNoShow={handleNoShow}
              recallFeedback={recallFeedback}
              actionLoading={actionLoading}
            />
          </BlurFade>
          <BlurFade delay={0.1}>
            <WaitingCustomerList
              waitingTickets={waitingTickets}
              avgServiceTime={service.averageServiceTime || 10}
            />
          </BlurFade>
        </div>
      </main>

      <QrStandeeModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        organization={organization}
      />
    </div>
  );
};
