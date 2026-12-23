import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ownerApi } from '../../api/ownerApi';
import { queueApi } from '../../api/queueApi';
import { Sidebar } from '../../components/owner/Sidebar';
import { ServiceQueueCard } from '../../components/owner/ServiceQueueCard';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { QrStandeeModal } from '../../components/owner/QrStandeeModal';
import {
  SpotlightCard,
  AnimatedCounter,
  LiveSignalDot,
  BlurFade,
} from '../../components/ui/kuefy-primitives';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import {
  Users,
  Radio,
  PlusCircle,
  AlertCircle,
  CheckCircle2,
  Layers,
  QrCode,
} from 'lucide-react';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinOwnerRoom, leaveOwnerRoom } = useSocket();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loadingToggle, setLoadingToggle] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);

  useEffect(() => {
    if (user?.id) joinOwnerRoom(user.id);
    return () => leaveOwnerRoom();
  }, [user?.id, joinOwnerRoom, leaveOwnerRoom]);

  const fetchDashboard = async () => {
    try {
      setError('');
      const res = await ownerApi.getDashboard();
      const data = res?.data;
      if (data && !data.hasOrganization) {
        navigate('/organization/setup');
        return;
      }
      setDashboardData(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    const handleSync = () => fetchDashboard();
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
  }, [socket]);

  const handleToggleQueue = async (serviceId, currentIsOpen) => {
    try {
      setLoadingToggle(serviceId);
      if (currentIsOpen) await queueApi.close(serviceId);
      else await queueApi.open(serviceId);
      await fetchDashboard();
    } catch (err) {
      alert(err.message || 'Failed to toggle queue status.');
    } finally {
      setLoadingToggle(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col md:flex-row min-h-[calc(100vh-5rem)]">
        <div className="w-64 hidden md:block bg-white dark:bg-[#0D0D10] border-r border-zinc-200/80 dark:border-white/[0.08] p-5">
          <LoadingSkeleton lines={4} />
        </div>
        <div className="flex-1 p-8">
          <LoadingSkeleton lines={6} />
        </div>
      </div>
    );
  }

  const { organization, stats, serviceQueues } = dashboardData || {};

  const kpis = [
    {
      label: 'Waiting Now',
      value: stats?.waitingNow ?? 0,
      sub: 'Across active queues',
      icon: Users,
      accent: 'text-[#09090B] dark:text-white',
      badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Serving',
      value: stats?.currentlyServing ?? 0,
      sub: 'At active counters',
      icon: Radio,
      accent: 'text-[#FF5A1F]',
      badge: 'bg-[#FF5A1F]/10 text-[#FF5A1F]',
    },
    {
      label: 'Live Queues',
      value: stats?.openQueues ?? 0,
      sub: `of ${stats?.totalServices ?? 0} total`,
      icon: Layers,
      accent: 'text-[#09090B] dark:text-white',
      badge: 'bg-zinc-100 dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300',
    },
    {
      label: 'Served Today',
      value: stats?.completedToday ?? 0,
      sub: 'Completed visits',
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400',
      badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-5rem)]">
      <Sidebar organization={organization} />

      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full">
        <BlurFade className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold tracking-[0.16em] text-emerald-600 dark:text-emerald-400 uppercase">
              <LiveSignalDot color="emerald" size="sm" />
              Operational Command
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white mt-1">
              Command Center
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Live queue control and throughput for{' '}
              <strong className="text-[#09090B] dark:text-white">{organization?.name}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-[#111114] text-[#09090B] dark:text-white border border-zinc-200 dark:border-white/10 hover:border-zinc-400 dark:hover:border-white/25 text-xs font-semibold rounded-full shadow-2xs transition-all cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-emerald-500" />
              <span>QR Standee</span>
            </button>

            <Link
              to="/organization/services"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#09090B] hover:bg-[#18181B] dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-[#09090B] text-xs font-semibold rounded-full shadow-xs transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Manage Services</span>
            </Link>
          </div>
        </BlurFade>

        {error && (
          <div className="p-4 mb-6 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Bento Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <BlurFade key={kpi.label} delay={idx * 0.05}>
                <SpotlightCard className="p-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {kpi.label}
                    </div>
                    <div className={`text-3xl sm:text-4xl font-mono font-bold tabular-nums mt-1.5 ${kpi.accent}`}>
                      <AnimatedCounter value={kpi.value} />
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">{kpi.sub}</div>
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.badge}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </SpotlightCard>
              </BlurFade>
            );
          })}
        </div>

        {/* Service Queues */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white">
                Active Service Queues
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Pause queues or launch the live operator dispatch desk.
              </p>
            </div>
          </div>

          {serviceQueues && serviceQueues.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {serviceQueues.map((item, idx) => (
                <BlurFade key={item.service._id} delay={idx * 0.04}>
                  <ServiceQueueCard
                    item={item}
                    onToggleQueue={handleToggleQueue}
                    loadingToggle={loadingToggle}
                  />
                </BlurFade>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#111114] rounded-3xl p-12 text-center border border-zinc-200/80 dark:border-white/[0.08] max-w-lg mx-auto">
              <Layers className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">No Services Yet</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Create your first service queue to start accepting guests.
              </p>
              <Link
                to="/organization/services"
                className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold rounded-full"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create First Service</span>
              </Link>
            </div>
          )}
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
