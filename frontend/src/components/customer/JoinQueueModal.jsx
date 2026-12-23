import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { queueApi } from '../../api/queueApi';
import { User, Phone, AlertCircle, Ticket, Clock, ShieldCheck } from 'lucide-react';

export const JoinQueueModal = ({ isOpen, onClose, service }) => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!service) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!phone.trim() || phone.trim().length < 7) {
      setError('Please enter a valid phone number (minimum 7 digits).');
      return;
    }

    try {
      setLoading(true);
      const res = await queueApi.join(service._id, {
        name: name.trim(),
        phone: phone.trim(),
      });

      const data = res?.data;
      const publicToken = data?.publicToken || data?.ticket?.publicToken;

      if (publicToken) {
        try {
          const saved = JSON.parse(
            localStorage.getItem('kuefy_active_tickets') ||
              localStorage.getItem('queueless_active_tickets') ||
              '[]'
          );
          const filtered = saved.filter((t) => t.publicToken !== publicToken);
          filtered.unshift({
            publicToken,
            ticketId: data.ticket?.id || data.ticket?._id,
            ticketNumber: data.ticket?.ticketNumber,
            serviceName: service.name,
            organizationName: data.ticket?.organizationName || service.organizationId?.name,
            status: data.ticket?.status || 'WAITING',
            joinedAt: data.ticket?.joinedAt || new Date().toISOString(),
          });
          localStorage.setItem('kuefy_active_tickets', JSON.stringify(filtered.slice(0, 5)));
          localStorage.removeItem('queueless_active_tickets');
        } catch (storageErr) {
          console.warn('Storage error:', storageErr);
        }

        onClose();
        navigate(`/customer/tickets/${publicToken}`);
      } else {
        throw new Error('Could not retrieve ticket token. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'Failed to join queue. Please check service status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Join Virtual Queue">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl">
          <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Selected Service
          </div>
          <div className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white mt-0.5">
            {service.name}
          </div>
          <div className="flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-300 mt-2.5 font-mono">
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5 text-emerald-500" />
              Prefix: <strong className="text-[#09090B] dark:text-white">{service.ticketPrefix}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FF5A1F]" />
              Avg: ~{service.averageServiceTime || 10}m
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aman Sharma"
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Mobile Number <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all"
            />
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1.5 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Used only for your live ticket recovery & turn alert.</span>
          </p>
        </div>

        <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-zinc-200/70 dark:border-white/[0.08]">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Get Virtual Pass
          </Button>
        </div>
      </form>
    </Modal>
  );
};
