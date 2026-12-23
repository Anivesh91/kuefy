import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Layers, ArrowUpRight } from 'lucide-react';
import { Badge } from '../common/Badge';
import { SpotlightCard } from '../ui/kuefy-primitives';

const CATEGORY_LABELS = {
  HOSPITAL_CLINIC: 'Hospital & Clinic',
  SALON_BARBER: 'Salon & Barber',
  DIAGNOSTIC_CENTER: 'Diagnostic Center',
  REPAIR_SERVICE_CENTER: 'Repair Center',
  CONSULTATION_CENTER: 'Consultation',
  OTHER: 'General Service',
};

export const OrgCard = ({ organization }) => {
  const openQueues = organization.openQueuesCount || 0;
  const totalServices =
    organization.servicesCount || (organization.services ? organization.services.length : 0);

  return (
    <SpotlightCard className="p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="text-[10px] font-mono font-semibold tracking-wider text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-white/[0.06] px-2.5 py-1 rounded-full border border-zinc-200/70 dark:border-white/[0.08] uppercase">
            {CATEGORY_LABELS[organization.category] || organization.category}
          </span>
          {openQueues > 0 ? (
            <Badge status="OPEN" text={`${openQueues} Live`} size="sm" />
          ) : (
            <Badge status="CLOSED" text="Paused" size="sm" />
          )}
        </div>

        <h3 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
          {organization.name}
        </h3>

        {organization.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1.5 leading-relaxed">
            {organization.description}
          </p>
        )}

        <div className="space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-5 mb-6">
          {organization.city && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="truncate">
                {organization.city}
                {organization.address ? ` · ${organization.address}` : ''}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Layers className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>
              {totalServices} {totalServices === 1 ? 'queue available' : 'queues available'}
            </span>
          </div>
        </div>
      </div>

      <Link
        to={`/customer/organizations/${organization.slug}`}
        className="w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-[#09090B] dark:text-white bg-zinc-100/90 dark:bg-white/[0.06] hover:bg-[#09090B] hover:text-white dark:hover:bg-white dark:hover:text-[#09090B] rounded-xl transition-all duration-200 border border-zinc-200/70 dark:border-white/[0.08]"
      >
        <span>View Live Queues</span>
        <ArrowUpRight className="w-4 h-4" />
      </Link>
    </SpotlightCard>
  );
};
