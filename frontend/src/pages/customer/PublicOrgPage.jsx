import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orgApi } from '../../api/orgApi';
import { ServiceCard } from '../../components/customer/ServiceCard';
import { JoinQueueModal } from '../../components/customer/JoinQueueModal';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { LiveSignalDot, BlurFade } from '../../components/ui/kuefy-primitives';
import { useSocket } from '../../context/SocketContext';
import { MapPin, Phone, ArrowLeft, Layers, AlertCircle } from 'lucide-react';
import { CATEGORY_LABELS } from '../../constants/categories';

export const PublicOrgPage = () => {
  const { slug } = useParams();
  const { socket, isConnected, joinOrgRoom, leaveOrgRoom } = useSocket();

  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedServiceForJoin, setSelectedServiceForJoin] = useState(null);

  const fetchOrganization = useCallback(
    async (isBackground = false) => {
      try {
        if (!isBackground) setLoading(true);
        setError('');
        const res = await orgApi.getBySlug(slug);
        setOrganization(res?.data?.organization || null);
      } catch (err) {
        if (!isBackground) setError(err.message || 'Failed to load organization profile.');
      } finally {
        if (!isBackground) setLoading(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    fetchOrganization(false);
  }, [slug, fetchOrganization]);

  useEffect(() => {
    if (!organization?._id) return;
    joinOrgRoom(organization._id);
    return () => {
      leaveOrgRoom(organization._id);
    };
  }, [organization?._id, joinOrgRoom, leaveOrgRoom]);

  useEffect(() => {
    if (!socket) return;

    const handleStatusChanged = (payload) => {
      setOrganization((prev) => {
        if (!prev || !prev.services) return prev;
        const updatedServices = prev.services.map((srv) => {
          if (srv._id === payload.serviceId) {
            return {
              ...srv,
              queue: { ...(srv.queue || {}), status: payload.status },
            };
          }
          return srv;
        });
        return { ...prev, services: updatedServices };
      });
      fetchOrganization(true);
    };

    const handleQueueUpdated = (payload) => {
      setOrganization((prev) => {
        if (!prev || !prev.services) return prev;
        const updatedServices = prev.services.map((srv) => {
          if (srv._id === payload.serviceId) {
            return {
              ...srv,
              waitingCount:
                payload.waitingCount !== undefined ? payload.waitingCount : srv.waitingCount,
              queue: {
                ...(srv.queue || {}),
                status: payload.status || srv.queue?.status,
              },
            };
          }
          return srv;
        });
        return { ...prev, services: updatedServices };
      });
      fetchOrganization(true);
    };

    const handleReconnect = () => fetchOrganization(true);

    socket.on('queue:updated', handleQueueUpdated);
    socket.on('queue:statusChanged', handleStatusChanged);
    socket.on('connect', handleReconnect);

    return () => {
      socket.off('queue:updated', handleQueueUpdated);
      socket.off('queue:statusChanged', handleStatusChanged);
      socket.off('connect', handleReconnect);
    };
  }, [socket, fetchOrganization]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton lines={5} />
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-2xl font-bold tracking-tight text-[#09090B] dark:text-white">
          Organization Not Found
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
          {error || 'This organization does not exist or is inactive.'}
        </p>
        <Link
          to="/customer"
          className="inline-flex mt-6 px-5 py-2.5 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold rounded-full"
        >
          Return to Directory
        </Link>
      </div>
    );
  }

  const services = organization.services || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <Link
        to="/customer"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Directory</span>
      </Link>

      {/* Storefront Hero Header */}
      <BlurFade>
        <div className="relative overflow-hidden bg-white dark:bg-[#111114] rounded-3xl p-6 sm:p-10 border border-zinc-200/80 dark:border-white/[0.08] shadow-card mb-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl"
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <span className="inline-block text-[10px] font-mono font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-white/[0.06] px-3 py-1 rounded-full border border-zinc-200/70 dark:border-white/[0.08] uppercase tracking-wider">
                {CATEGORY_LABELS[organization.category] || organization.category}
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white mt-3">
                {organization.name}
              </h1>
              {organization.description && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-2xl leading-relaxed">
                  {organization.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-5 text-xs text-zinc-600 dark:text-zinc-400">
                {(organization.city || organization.address) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                    {[organization.address, organization.city].filter(Boolean).join(', ')}
                  </span>
                )}
                {organization.phone && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-zinc-400" />
                    {organization.phone}
                  </span>
                )}
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-semibold self-start shrink-0 ${
                isConnected
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400'
              }`}
            >
              <LiveSignalDot color={isConnected ? 'emerald' : 'amber'} size="sm" />
              <span>{isConnected ? 'Live Updates' : 'Reconnecting...'}</span>
            </div>
          </div>
        </div>
      </BlurFade>

      {/* Services Section */}
      <div className="flex items-center gap-2 mb-5">
        <Layers className="w-4 h-4 text-zinc-400" />
        <h2 className="text-sm font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Available Queues ({services.length})
        </h2>
      </div>

      {services.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] p-12 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No active service queues have been added yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service, idx) => (
            <BlurFade key={service._id} delay={idx * 0.05}>
              <ServiceCard
                service={{ ...service, organizationId: organization }}
                onJoinClick={(srv) => setSelectedServiceForJoin(srv)}
              />
            </BlurFade>
          ))}
        </div>
      )}

      <JoinQueueModal
        isOpen={Boolean(selectedServiceForJoin)}
        onClose={() => setSelectedServiceForJoin(null)}
        service={selectedServiceForJoin}
      />
    </div>
  );
};
