import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { orgApi } from '../../api/orgApi';
import { OrgCard } from '../../components/customer/OrgCard';
import { FindTicketModal } from '../../components/customer/FindTicketModal';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { LiveSignalDot, BlurFade } from '../../components/ui/kuefy-primitives';
import { useSocket } from '../../context/SocketContext';
import { Search, MapPin, AlertCircle, Building2, Ticket } from 'lucide-react';

const CATEGORIES = [
  { id: 'ALL', label: 'All' },
  { id: 'HOSPITAL_CLINIC', label: 'Hospital & Clinic' },
  { id: 'SALON_BARBER', label: 'Salon & Barber' },
  { id: 'DIAGNOSTIC_CENTER', label: 'Diagnostics' },
  { id: 'REPAIR_SERVICE_CENTER', label: 'Repair & Service' },
  { id: 'CONSULTATION_CENTER', label: 'Consultation' },
  { id: 'OTHER', label: 'Other' },
];

export const CustomerHomePage = () => {
  const { socket, isConnected, joinDirectoryRoom, leaveDirectoryRoom } = useSocket();
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [city, setCity] = useState('');
  const [isFindTicketOpen, setIsFindTicketOpen] = useState(false);

  useEffect(() => {
    joinDirectoryRoom();
    return () => {
      leaveDirectoryRoom();
    };
  }, [joinDirectoryRoom, leaveDirectoryRoom]);

  const fetchOrganizations = useCallback(
    async (isBackground = false) => {
      try {
        if (!isBackground) setLoading(true);
        setError('');
        const params = {};
        if (searchTerm.trim()) params.search = searchTerm.trim();
        if (selectedCategory !== 'ALL') params.category = selectedCategory;
        if (city.trim()) params.city = city.trim();

        const res = await orgApi.search(params);
        setOrganizations(res?.data?.organizations || []);
      } catch (err) {
        setError(err.message || 'Failed to load directory. Please try again.');
      } finally {
        if (!isBackground) setLoading(false);
      }
    },
    [searchTerm, selectedCategory, city]
  );

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  useEffect(() => {
    if (!socket) return;

    const handleQueueStatusChanged = (payload) => {
      setOrganizations((prevOrgs) =>
        prevOrgs.map((org) => {
          if (org._id === payload.organizationId) {
            let currentOpen = org.openQueuesCount || 0;
            if (payload.status === 'OPEN') {
              currentOpen = Math.min(currentOpen + 1, org.servicesCount || 99);
            } else if (payload.status === 'CLOSED') {
              currentOpen = Math.max(0, currentOpen - 1);
            }
            return { ...org, openQueuesCount: currentOpen };
          }
          return org;
        })
      );
      fetchOrganizations(true);
    };

    const handleQueueUpdated = () => fetchOrganizations(true);
    const handleReconnect = () => fetchOrganizations(true);

    socket.on('queue:statusChanged', handleQueueStatusChanged);
    socket.on('queue:updated', handleQueueUpdated);
    socket.on('connect', handleReconnect);

    return () => {
      socket.off('queue:statusChanged', handleQueueStatusChanged);
      socket.off('queue:updated', handleQueueUpdated);
      socket.off('connect', handleReconnect);
    };
  }, [socket, fetchOrganizations]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrganizations(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <BlurFade className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold tracking-[0.16em] text-emerald-600 dark:text-emerald-400 uppercase">
            <LiveSignalDot color={isConnected ? 'emerald' : 'amber'} size="sm" />
            Live Directory
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white mt-1.5">
            Find a Virtual Queue
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
            Check live wait times and claim your spot remotely — zero app downloads.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFindTicketOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 hover:border-zinc-400 dark:hover:border-white/25 text-xs font-semibold text-[#09090B] dark:text-white shadow-2xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <Ticket className="w-4 h-4 text-[#FF5A1F]" />
          <span>Find My Active Ticket</span>
        </button>
      </BlurFade>

      {/* Search & Filters */}
      <BlurFade delay={0.06} className="bg-white dark:bg-[#111114] rounded-2xl p-3 sm:p-4 border border-zinc-200/80 dark:border-white/[0.08] shadow-card mb-6">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search clinic, salon, service center..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/[0.08] text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="sm:col-span-4 relative">
            <MapPin className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Filter by city..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/[0.08] text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 focus:border-emerald-500 transition-all"
            />
          </div>

          <button
            type="submit"
            className="sm:col-span-2 py-2.5 px-5 rounded-xl bg-[#09090B] hover:bg-[#18181B] dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-[#09090B] text-sm font-semibold transition-all cursor-pointer active:scale-[0.98]"
          >
            Search
          </button>
        </form>
      </BlurFade>

      {/* Category Filter Pills with layoutId */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-8">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'text-white dark:text-[#09090B]'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white bg-white/70 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.07]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="cat-filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#09090B] dark:bg-white"
                />
              )}
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 mb-6 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-56 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/70 dark:border-white/[0.06] p-6"
            >
              <LoadingSkeleton lines={3} />
            </div>
          ))}
        </div>
      ) : organizations.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">
            No matching organizations
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {organizations.map((org, idx) => (
            <BlurFade key={org._id} delay={Math.min(idx * 0.04, 0.25)}>
              <OrgCard organization={org} />
            </BlurFade>
          ))}
        </div>
      )}

      <FindTicketModal isOpen={isFindTicketOpen} onClose={() => setIsFindTicketOpen(false)} />
    </div>
  );
};
