import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { ticketApi } from '../../api/ticketApi';
import { Phone, Search, AlertCircle, ArrowRight } from 'lucide-react';

export const FindTicketModal = ({ isOpen, onClose }) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tickets, setTickets] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');

    if (!phone.trim() || phone.trim().length < 4) {
      setError('Please enter at least 4 digits of your phone number.');
      return;
    }

    try {
      setLoading(true);
      const res = await ticketApi.lookup(phone.trim());
      setTickets(res?.data?.tickets || []);
    } catch (err) {
      setError(err.message || 'Failed to lookup tickets.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTickets(null);
    setPhone('');
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Find Active Ticket">
      <div className="space-y-4">
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          Closed your tab? Enter your phone number to instantly restore your live pass.
        </p>

        <form onSubmit={handleSearch} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Phone Number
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
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" variant="primary" size="md" className="w-full" loading={loading}>
            <Search className="w-4 h-4" />
            <span>Lookup Tickets</span>
          </Button>
        </form>

        {tickets !== null && (
          <div className="pt-4 border-t border-zinc-200/70 dark:border-white/[0.08] space-y-3">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {tickets.length > 0 ? `${tickets.length} Active Ticket(s)` : 'No Active Tickets'}
            </h4>

            {tickets.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No waiting or called tickets found under this phone number.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.08] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-base text-[#09090B] dark:text-white">
                          {t.ticketNumber}
                        </span>
                        <Badge status={t.status} size="sm" />
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {t.service?.name}
                        {t.organization?.name ? ` · ${t.organization.name}` : ''}
                      </div>
                    </div>

                    <Link
                      to={`/customer/tickets/${t.publicToken}`}
                      onClick={handleClose}
                      className="px-3 py-1.5 rounded-xl bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold inline-flex items-center gap-1 hover:opacity-90 transition-opacity"
                    >
                      <span>Track</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
