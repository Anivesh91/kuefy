import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orgApi } from '../../api/orgApi';
import { serviceApi } from '../../api/serviceApi';
import { Sidebar } from '../../components/owner/Sidebar';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { BlurFade } from '../../components/ui/kuefy-primitives';
import { Layers, PlusCircle, Edit2, Trash2, PlayCircle, AlertCircle } from 'lucide-react';

export const ServicesPage = () => {
  const [organization, setOrganization] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    ticketPrefix: '',
    averageServiceTime: 10,
    description: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await orgApi.getMe();
      const org = res?.data?.organization;
      if (org) {
        setOrganization(org);
        const srvRes = await serviceApi.getByOrg(org._id);
        setServices(srvRes?.data?.services || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setFormData({ name: '', ticketPrefix: '', averageServiceTime: 10, description: '' });
    setModalError('');
    setIsCreateModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name || '',
      ticketPrefix: service.ticketPrefix || '',
      averageServiceTime: service.averageServiceTime || 10,
      description: service.description || '',
    });
    setModalError('');
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!organization?._id) {
      setModalError('Organization details not loaded. Please refresh the page.');
      return;
    }
    if (!formData.name.trim()) {
      setModalError('Service name is required.');
      return;
    }
    if (!formData.ticketPrefix.trim()) {
      setModalError('Ticket prefix is required (e.g. A, B, GC).');
      return;
    }
    try {
      setModalLoading(true);
      await serviceApi.create(organization._id, {
        name: formData.name.trim(),
        ticketPrefix: formData.ticketPrefix.trim().toUpperCase(),
        averageServiceTime: Number(formData.averageServiceTime) || 10,
        description: formData.description.trim(),
      });
      setIsCreateModalOpen(false);
      await fetchData();
    } catch (err) {
      setModalError(err.message || 'Failed to create service.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateService = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!formData.name.trim()) {
      setModalError('Service name is required.');
      return;
    }
    if (!formData.ticketPrefix.trim()) {
      setModalError('Ticket prefix is required.');
      return;
    }
    try {
      setModalLoading(true);
      await serviceApi.update(editingService._id, {
        name: formData.name.trim(),
        ticketPrefix: formData.ticketPrefix.trim().toUpperCase(),
        averageServiceTime: Number(formData.averageServiceTime) || 10,
        description: formData.description.trim(),
      });
      setEditingService(null);
      await fetchData();
    } catch (err) {
      setModalError(err.message || 'Failed to update service.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeactivate = async (serviceId, serviceName) => {
    if (!window.confirm(`Deactivate service "${serviceName}"? New guests won't be able to join.`)) {
      return;
    }
    try {
      await serviceApi.deactivate(serviceId);
      await fetchData();
    } catch (err) {
      alert(err.message || 'Failed to deactivate service.');
    }
  };

  const inputCls =
    'w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 focus:border-emerald-500 transition-all';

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

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-5rem)]">
      <Sidebar organization={organization} />

      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full">
        <BlurFade className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-mono font-semibold tracking-[0.16em] text-emerald-600 dark:text-emerald-400 uppercase">
              Service Directory
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white mt-1">
              Services & Queues
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Configure counters, ticket prefixes, and average wait times for{' '}
              <strong className="text-[#09090B] dark:text-white">{organization?.name}</strong>.
            </p>
          </div>

          <Button variant="primary" onClick={openCreateModal} className="!rounded-full">
            <PlusCircle className="w-4 h-4" />
            <span>Add Service</span>
          </Button>
        </BlurFade>

        {error && (
          <div className="p-4 mb-6 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {services.length > 0 ? (
          <BlurFade delay={0.08}>
            <div className="bg-white dark:bg-[#111114] rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50/70 dark:bg-white/[0.02] text-[10px] font-mono uppercase tracking-wider text-zinc-500 border-b border-zinc-100 dark:border-white/[0.06]">
                  <tr>
                    <th className="px-6 py-4">Prefix</th>
                    <th className="px-6 py-4">Service</th>
                    <th className="px-6 py-4">Avg Time</th>
                    <th className="px-6 py-4">Queue</th>
                    <th className="px-6 py-4">State</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
                  {services.map((service) => {
                    const queue = service.queue || { status: 'CLOSED' };
                    return (
                      <tr key={service._id} className="hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]">
                            {service.ticketPrefix}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-sm text-[#09090B] dark:text-white">
                            {service.name}
                          </div>
                          {service.description && (
                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                              {service.description}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 font-mono text-zinc-600 dark:text-zinc-400">
                          ~{service.averageServiceTime || 10}m
                        </td>
                        <td className="px-6 py-4">
                          <Badge status={queue.status === 'OPEN' ? 'OPEN' : 'CLOSED'} size="sm" />
                        </td>
                        <td className="px-6 py-4">
                          <Badge status={service.isActive !== false ? 'ACTIVE' : 'INACTIVE'} size="sm" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/organization/queues/${service._id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-[#09090B] hover:text-white dark:bg-white/[0.06] dark:hover:bg-white dark:hover:text-[#09090B] font-semibold transition-colors"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                              <span>Desk</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(service)}
                              className="p-2 rounded-lg text-zinc-500 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeactivate(service._id, service.name)}
                              className="p-2 rounded-lg text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                              title="Deactivate"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          </BlurFade>
        ) : (
          <div className="bg-white dark:bg-[#111114] rounded-3xl p-12 text-center border border-zinc-200/80 dark:border-white/[0.08] max-w-lg mx-auto">
            <Layers className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">No services configured</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Create your first queue service to start serving customers.
            </p>
            <Button variant="primary" onClick={openCreateModal} className="mt-6 !rounded-full">
              <PlusCircle className="w-4 h-4" />
              <span>Create First Service</span>
            </Button>
          </div>
        )}
      </main>

      {/* Create Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Service">
        <form onSubmit={handleCreateService} className="space-y-4">
          {modalError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-600 dark:text-rose-400 text-xs">
              {modalError}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Service Name *</label>
            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. General Consultation" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Ticket Prefix *</label>
              <input type="text" required maxLength={4} value={formData.ticketPrefix} onChange={(e) => setFormData({ ...formData, ticketPrefix: e.target.value.toUpperCase() })} placeholder="A" className={`${inputCls} font-mono uppercase`} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Avg Time (min)</label>
              <input type="number" min={1} max={180} value={formData.averageServiceTime} onChange={(e) => setFormData({ ...formData, averageServiceTime: e.target.value })} className={`${inputCls} font-mono`} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Description</label>
            <textarea rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Optional short note..." className={inputCls} />
          </div>
          <div className="pt-3 flex justify-end gap-2 border-t border-zinc-200/70 dark:border-white/[0.08]">
            <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={modalLoading}>Create Service</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={Boolean(editingService)} onClose={() => setEditingService(null)} title="Edit Service">
        <form onSubmit={handleUpdateService} className="space-y-4">
          {modalError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-600 dark:text-rose-400 text-xs">
              {modalError}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Service Name *</label>
            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Ticket Prefix *</label>
              <input type="text" required maxLength={4} value={formData.ticketPrefix} onChange={(e) => setFormData({ ...formData, ticketPrefix: e.target.value.toUpperCase() })} className={`${inputCls} font-mono uppercase`} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Avg Time (min)</label>
              <input type="number" min={1} max={180} value={formData.averageServiceTime} onChange={(e) => setFormData({ ...formData, averageServiceTime: e.target.value })} className={`${inputCls} font-mono`} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Description</label>
            <textarea rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className={inputCls} />
          </div>
          <div className="pt-3 flex justify-end gap-2 border-t border-zinc-200/70 dark:border-white/[0.08]">
            <Button variant="secondary" onClick={() => setEditingService(null)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={modalLoading}>Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
