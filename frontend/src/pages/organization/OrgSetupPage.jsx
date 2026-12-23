import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { orgApi } from '../../api/orgApi';
import { serviceApi } from '../../api/serviceApi';
import { Button } from '../../components/common/Button';
import { BlurFade } from '../../components/ui/kuefy-primitives';
import { CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';

const CATEGORIES = [
  { id: 'HOSPITAL_CLINIC', label: 'Hospital & Clinic' },
  { id: 'SALON_BARBER', label: 'Salon & Barber' },
  { id: 'DIAGNOSTIC_CENTER', label: 'Diagnostic Center' },
  { id: 'REPAIR_SERVICE_CENTER', label: 'Repair & Service Center' },
  { id: 'CONSULTATION_CENTER', label: 'Consultation Center' },
  { id: 'OTHER', label: 'Other Service' },
];

export const OrgSetupPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [orgData, setOrgData] = useState({
    name: '',
    category: 'HOSPITAL_CLINIC',
    city: '',
    address: '',
    phone: '',
    description: '',
  });

  const [serviceData, setServiceData] = useState({
    name: '',
    ticketPrefix: 'A',
    averageServiceTime: 10,
    description: '',
  });

  const handleStep1Submit = (e) => {
    e.preventDefault();
    if (!orgData.name.trim()) {
      setError('Organization name is required.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleFinishSetup = async (e) => {
    e.preventDefault();
    setError('');
    if (!serviceData.name.trim()) {
      setError('First service name is required.');
      return;
    }
    if (!serviceData.ticketPrefix.trim()) {
      setError('Ticket prefix is required (e.g. A, GC, D).');
      return;
    }

    try {
      setLoading(true);
      const orgRes = await orgApi.create({
        name: orgData.name.trim(),
        category: orgData.category,
        city: orgData.city.trim(),
        address: orgData.address.trim(),
        phone: orgData.phone.trim(),
        description: orgData.description.trim(),
      });
      const newOrg = orgRes?.data?.organization;
      if (newOrg?._id) {
        await serviceApi.create(newOrg._id, {
          name: serviceData.name.trim(),
          ticketPrefix: serviceData.ticketPrefix.toUpperCase().trim(),
          averageServiceTime: Number(serviceData.averageServiceTime) || 10,
          description: serviceData.description.trim(),
        });
      }
      navigate('/organization/dashboard');
    } catch (err) {
      setError(err.message || 'Setup failed. Please review your inputs.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl text-sm text-[#09090B] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 focus:border-emerald-500 transition-all';

  return (
    <div className="min-h-[calc(100vh-5rem)] py-12 px-4 sm:px-6 bg-dot-grid">
      <div className="max-w-xl mx-auto">
        <BlurFade className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[11px] font-mono font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Quick Setup</span>
          </div>
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-white">
            Launch your venue
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Two fast steps and your QR queue is live.
          </p>
        </BlurFade>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {[1, 2].map((s) => (
            <React.Fragment key={s}>
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                    step >= s
                      ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
                      : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {step > s ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : s}
                </div>
                <span
                  className={`text-xs font-semibold ${
                    step >= s ? 'text-[#09090B] dark:text-white' : 'text-zinc-400'
                  }`}
                >
                  {s === 1 ? 'Venue Details' : 'First Queue'}
                </span>
              </div>
              {s === 1 && (
                <div className="w-12 h-px bg-zinc-300 dark:bg-zinc-700" />
              )}
            </React.Fragment>
          ))}
        </div>

        <BlurFade delay={0.1} className="bg-white dark:bg-[#111114] rounded-3xl p-7 sm:p-9 border border-zinc-200/80 dark:border-white/[0.08] shadow-card">
          {error && (
            <div className="p-3 mb-5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleStep1Submit}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Business / Clinic Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={orgData.name}
                    onChange={(e) => setOrgData({ ...orgData, name: e.target.value })}
                    placeholder="e.g. Apex Dental Studio"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={orgData.category}
                    onChange={(e) => setOrgData({ ...orgData, category: e.target.value })}
                    className={inputCls}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={orgData.city}
                      onChange={(e) => setOrgData({ ...orgData, city: e.target.value })}
                      placeholder="Mumbai"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={orgData.phone}
                      onChange={(e) => setOrgData({ ...orgData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Address
                  </label>
                  <input
                    type="text"
                    value={orgData.address}
                    onChange={(e) => setOrgData({ ...orgData, address: e.target.value })}
                    placeholder="Street, Landmark"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={orgData.description}
                    onChange={(e) => setOrgData({ ...orgData, description: e.target.value })}
                    placeholder="Short intro visible to customers..."
                    className={inputCls}
                  />
                </div>

                <div className="pt-3 flex justify-end">
                  <Button type="submit" variant="primary" className="!rounded-full">
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.form>
            ) : (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleFinishSetup}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    First Service Queue Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceData.name}
                    onChange={(e) => setServiceData({ ...serviceData, name: e.target.value })}
                    placeholder="e.g. General Consultation"
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Ticket Prefix *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={4}
                      value={serviceData.ticketPrefix}
                      onChange={(e) =>
                        setServiceData({ ...serviceData, ticketPrefix: e.target.value.toUpperCase() })
                      }
                      placeholder="A"
                      className={`${inputCls} font-mono uppercase`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Avg Time (min)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={serviceData.averageServiceTime}
                      onChange={(e) =>
                        setServiceData({ ...serviceData, averageServiceTime: e.target.value })
                      }
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={serviceData.description}
                    onChange={(e) => setServiceData({ ...serviceData, description: e.target.value })}
                    placeholder="Optional note for guests..."
                    className={inputCls}
                  />
                </div>

                <div className="pt-3 flex items-center justify-between">
                  <Button type="button" variant="secondary" onClick={() => setStep(1)} className="!rounded-full">
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </Button>
                  <Button type="submit" variant="emerald" loading={loading} className="!rounded-full">
                    <span>Launch Command Center</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </BlurFade>
      </div>
    </div>
  );
};
