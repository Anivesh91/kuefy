import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { orgApi } from '../../api/orgApi';
import { OrgCard } from '../../components/customer/OrgCard';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { LiveSignalDot, BlurFade } from '../../components/ui/kuefy-primitives';
import { useSocket } from '../../context/SocketContext';
import { Search, ArrowLeft, Building2 } from 'lucide-react';

export const SearchResultsPage = () => {
  const { socket, joinDirectoryRoom, leaveDirectoryRoom } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const city = searchParams.get('city') || '';

  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [queryInput, setQueryInput] = useState(search);

  useEffect(() => {
    joinDirectoryRoom();
    return () => {
      leaveDirectoryRoom();
    };
  }, [joinDirectoryRoom, leaveDirectoryRoom]);

  const fetchResults = useCallback(
    async (isBackground = false) => {
      try {
        if (!isBackground) setLoading(true);
        const res = await orgApi.search({ search, category, city });
        setOrganizations(res?.data?.organizations || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (!isBackground) setLoading(false);
      }
    },
    [search, category, city]
  );

  useEffect(() => {
    fetchResults(false);
  }, [search, category, city, fetchResults]);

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
      fetchResults(true);
    };

    const handleQueueUpdated = () => fetchResults(true);
    const handleReconnect = () => fetchResults(true);

    socket.on('queue:statusChanged', handleQueueStatusChanged);
    socket.on('queue:updated', handleQueueUpdated);
    socket.on('connect', handleReconnect);

    return () => {
      socket.off('queue:statusChanged', handleQueueStatusChanged);
      socket.off('queue:updated', handleQueueUpdated);
      socket.off('connect', handleReconnect);
    };
  }, [socket, fetchResults]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ search: queryInput.trim() });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <Link
            to="/customer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white mb-3 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Discovery</span>
          </Link>
          <span className="block text-[11px] font-mono font-semibold tracking-[0.16em] text-emerald-600 dark:text-emerald-400 uppercase">
            Directory & Results
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white mt-1">
            {search ? `Results for “${search}”` : 'All Organizations'}
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-semibold self-start sm:self-auto">
          <LiveSignalDot color="emerald" size="sm" />
          <span>Real-Time Sync</span>
        </div>
      </div>

      {/* Refine Search */}
      <BlurFade delay={0.06} className="bg-white dark:bg-[#111114] p-3 rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] shadow-card mb-8">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Refine search by name, service, or keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-white/[0.08] text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 focus:border-emerald-500 transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#09090B] hover:bg-[#18181B] dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-[#09090B] text-sm font-semibold transition-all cursor-pointer"
          >
            Search
          </button>
        </form>
      </BlurFade>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/70 dark:border-white/[0.06] p-6">
              <LoadingSkeleton lines={3} />
            </div>
          ))}
        </div>
      ) : organizations.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] p-12 text-center max-w-lg mx-auto">
          <Building2 className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">No results found</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            We couldn’t find any venues matching your search.
          </p>
          <Link
            to="/customer"
            className="inline-flex items-center mt-5 px-5 py-2.5 rounded-full bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold"
          >
            Browse All Venues
          </Link>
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
    </div>
  );
};
