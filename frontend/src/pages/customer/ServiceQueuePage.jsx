import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { serviceApi } from '../../api/serviceApi';
import { queueApi } from '../../api/queueApi';
import { JoinQueueModal } from '../../components/customer/JoinQueueModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { BorderBeamContainer, ShimmerButton, LiveSignalDot, BlurFade } from '../../components/ui/kuefy-primitives';
import { useSocket } from '../../context/SocketContext';
import { ArrowLeft, ArrowRight, AlertCircle, Clock, Users, Building2 } from 'lucide-react';

export const ServiceQueuePage = () => {
  const { serviceId } = useParams();
  const { socket, joinServiceRoom, leaveServiceRoom } = useSocket();

  const [service, setService] = useState(null);
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [serviceRes, queueRes] = await Promise.all([
        serviceApi.getById(serviceId),
        queueApi.getPublic(serviceId),
      ]);
      setService(serviceRes?.data?.service || null);
      setQueueData(queueRes?.data || null);
    } catch (err) {
      setError(err.message || 'Failed to load service queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    joinServiceRoom(serviceId);
    return () => leaveServiceRoom(serviceId);
  }, [serviceId]);

  useEffect(() => {
    if (!socket) return;
    const handleSync = (payload) => {
      if (!payload?.serviceId || payload.serviceId === serviceId) fetchData();
    };
    socket.on('queue:updated', handleSync);
    socket.on('queue:statusChanged', handleSync);
    return () => {
      socket.off('queue:updated', handleSync);
      socket.off('queue:statusChanged', handleSync);
    };
  }, [socket, serviceId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <LoadingSkeleton lines={5} />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-[#09090B] dark:text-white">Service Not Found</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
          {error || 'This service is inactive or not found.'}
        </p>
        <Link
          to="/customer"
          className="inline-flex mt-6 px-5 py-2.5 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold rounded-full"
        >
          Browse All Queues
        </Link>
      </div>
    );
  }

  const isOpen = queueData?.status === 'OPEN';
  const waitingCount = queueData?.waitingCount || 0;
  const avgTime = service.averageServiceTime || 10;
  const estWait = waitingCount * avgTime;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {service.organizationId?.slug ? (
        <Link
          to={`/customer/organizations/${service.organizationId.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {service.organizationId.name || 'Organization'}</span>
        </Link>
      ) : (
        <Link
          to="/customer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </Link>
      )}

      <BlurFade>
        <BorderBeamContainer
          subtle={!isOpen}
          duration={8}
          radius="rounded-3xl"
          innerClassName="bg-white dark:bg-[#111114] p-7 sm:p-10 shadow-card"
        >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-zinc-200/70 dark:border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#09090B] text-white dark:bg-white dark:text-[#09090B] rounded-lg">
                {service.ticketPrefix}
              </span>
              {service.organizationId?.name && (
                <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <Building2 className="w-3.5 h-3.5" />
                  {service.organizationId.name}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white">
              {service.name}
            </h1>
            {service.description && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">{service.description}</p>
            )}
          </div>

          <Badge status={isOpen ? 'OPEN' : 'CLOSED'} size="lg" />
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-7">
          <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.08] p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Users className="w-4 h-4 text-emerald-500" />
              Waiting Now
            </div>
            <div className="text-5xl font-mono font-bold tabular-nums text-[#09090B] dark:text-white mt-2">
              {waitingCount}
            </div>
            <div className="text-xs text-zinc-500 mt-1">People ahead of you</div>
          </div>

          <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.08] p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Clock className="w-4 h-4 text-[#FF5A1F]" />
              Estimated Wait
            </div>
            <div className="text-5xl font-mono font-bold tabular-nums text-[#09090B] dark:text-white mt-2">
              {waitingCount > 0 ? `${estWait}m` : '0m'}
            </div>
            <div className="text-xs text-zinc-500 mt-1">Avg ~{avgTime}m per guest</div>
          </div>
        </div>

        {isOpen ? (
          <ShimmerButton
            onClick={() => setIsJoinModalOpen(true)}
            className="w-full !rounded-2xl !py-4 !text-base"
          >
            <span>Join This Queue Now</span>
            <ArrowRight className="w-4 h-4" />
          </ShimmerButton>
        ) : (
          <Button variant="secondary" disabled className="w-full py-4 opacity-60">
            Queue Currently Closed
          </Button>
        )}

        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] font-mono text-zinc-400">
          <LiveSignalDot color={isOpen ? 'emerald' : 'zinc'} size="sm" pulse={isOpen} />
          <span>Updates automatically — no refresh needed</span>
        </div>
      </BorderBeamContainer>
      </BlurFade>

      <JoinQueueModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        service={service}
      />
    </div>
  );
};
