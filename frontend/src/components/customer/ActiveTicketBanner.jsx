import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ticketApi } from '../../api/ticketApi';
import { useSocket } from '../../context/SocketContext';
import { LiveSignalDot } from '../ui/kuefy-primitives';
import { ArrowRight, X } from 'lucide-react';

export const ActiveTicketBanner = () => {
  const location = useLocation();
  const { socket, joinTicketRoom, leaveTicketRoom } = useSocket();
  const [activeTicket, setActiveTicket] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  const purgeTicketFromStorage = (publicToken) => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('kuefy_active_tickets') ||
          localStorage.getItem('queueless_active_tickets') ||
          '[]'
      );
      const updated = saved.filter((t) => t.publicToken !== publicToken);
      localStorage.setItem('kuefy_active_tickets', JSON.stringify(updated));
      localStorage.removeItem('queueless_active_tickets');
    } catch (e) {}
    setActiveTicket(null);
  };

  const verifyAndLoadActiveTicket = async () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('kuefy_active_tickets') ||
          localStorage.getItem('queueless_active_tickets') ||
          '[]'
      );
      if (!Array.isArray(saved) || saved.length === 0) {
        setActiveTicket(null);
        return;
      }

      const candidate = saved.find(
        (t) => t.status !== 'CANCELLED' && t.status !== 'COMPLETED' && t.status !== 'NO_SHOW'
      );

      if (!candidate || !candidate.publicToken) {
        setActiveTicket(null);
        return;
      }

      try {
        const res = await ticketApi.track(candidate.publicToken);
        const data = res?.data;
        const liveTicket = data?.ticket;

        if (liveTicket && ['WAITING', 'CALLED', 'SERVING'].includes(liveTicket.status)) {
          setActiveTicket({
            ticketId: liveTicket.id || liveTicket._id || candidate.ticketId,
            publicToken: liveTicket.publicToken,
            ticketNumber: liveTicket.ticketNumber,
            serviceName: data.service?.name || candidate.serviceName,
            organizationName: data.organization?.name || candidate.organizationName,
            status: liveTicket.status,
          });
        } else {
          purgeTicketFromStorage(candidate.publicToken);
        }
      } catch (err) {
        purgeTicketFromStorage(candidate.publicToken);
      }
    } catch (e) {
      console.warn('ActiveTicketBanner verification error:', e);
    }
  };

  useEffect(() => {
    verifyAndLoadActiveTicket();
  }, []);

  useEffect(() => {
    if (!activeTicket?.ticketId) return;
    joinTicketRoom(activeTicket.publicToken, activeTicket.ticketId);
    return () => {
      leaveTicketRoom(activeTicket.ticketId);
    };
  }, [activeTicket?.ticketId, activeTicket?.publicToken, joinTicketRoom, leaveTicketRoom]);

  useEffect(() => {
    if (!socket || !activeTicket) return;

    const handleTicketEnd = (payload) => {
      const matchId =
        payload?.ticketId &&
        activeTicket.ticketId &&
        payload.ticketId.toString() === activeTicket.ticketId.toString();
      const matchToken = payload?.publicToken && payload.publicToken === activeTicket.publicToken;
      if (matchId || matchToken) {
        purgeTicketFromStorage(activeTicket.publicToken);
      }
    };

    const handleStatusUpdate = (payload) => {
      const matchId =
        payload?.ticketId &&
        activeTicket.ticketId &&
        payload.ticketId.toString() === activeTicket.ticketId.toString();
      if (matchId && payload.status) {
        setActiveTicket((prev) => (prev ? { ...prev, status: payload.status } : prev));
      }
    };

    socket.on('ticket:called', handleStatusUpdate);
    socket.on('ticket:serving', handleStatusUpdate);
    socket.on('ticket:completed', handleTicketEnd);
    socket.on('ticket:cancelled', handleTicketEnd);
    socket.on('ticket:noShow', handleTicketEnd);

    return () => {
      socket.off('ticket:called', handleStatusUpdate);
      socket.off('ticket:serving', handleStatusUpdate);
      socket.off('ticket:completed', handleTicketEnd);
      socket.off('ticket:cancelled', handleTicketEnd);
      socket.off('ticket:noShow', handleTicketEnd);
    };
  }, [socket, activeTicket]);

  const hidden =
    !activeTicket ||
    dismissed ||
    location.pathname === '/organization/login' ||
    location.pathname === '/organization/register' ||
    location.pathname.startsWith('/customer/tickets/');

  const isCalled = activeTicket?.status === 'CALLED';

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="px-3 sm:px-6 pt-2 relative z-30"
        >
          <div
            className={`mx-auto max-w-6xl rounded-2xl px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs shadow-lg border ${
              isCalled
                ? 'bg-[#FF5A1F] text-white border-[#FF7A47]'
                : 'bg-[#09090B] text-white border-white/10'
            }`}
          >
            <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
              <LiveSignalDot color={isCalled ? 'emerald' : 'emerald'} size="sm" />
              <span className="font-mono uppercase tracking-wider text-[10px] text-white/70">
                {isCalled ? 'Your Turn!' : 'Active Ticket'}
              </span>
              <span className="font-mono font-bold bg-white/15 px-2 py-0.5 rounded-md border border-white/20">
                {activeTicket.ticketNumber}
              </span>
              {activeTicket.organizationName && (
                <span className="text-white/90">
                  at <strong>{activeTicket.organizationName}</strong>
                </span>
              )}
              {activeTicket.serviceName && (
                <span className="text-white/60 hidden md:inline">({activeTicket.serviceName})</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Link
                to={`/customer/tickets/${activeTicket.publicToken}`}
                className="inline-flex items-center gap-1.5 bg-white text-[#09090B] font-semibold px-3 py-1 rounded-full hover:bg-zinc-100 transition-colors"
              >
                <span>Open Pass</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={() => setDismissed(true)}
                className="text-white/70 hover:text-white p-1 rounded-full cursor-pointer"
                title="Dismiss banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
