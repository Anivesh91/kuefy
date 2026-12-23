export const CATEGORIES = [
  { id: 'HOSPITAL_CLINIC', label: 'Hospital & Clinic' },
  { id: 'SALON_BARBER', label: 'Salon & Barber' },
  { id: 'DIAGNOSTIC_CENTER', label: 'Diagnostic Center' },
  { id: 'REPAIR_SERVICE_CENTER', label: 'Repair & Service Center' },
  { id: 'CONSULTATION_CENTER', label: 'Consultation Center' },
  { id: 'OTHER', label: 'Other' },
];

export const CATEGORY_FILTER_OPTIONS = [{ id: 'ALL', label: 'All' }, ...CATEGORIES];

export const CATEGORY_LABELS = CATEGORIES.reduce((acc, cat) => {
  acc[cat.id] = cat.id === 'OTHER' ? 'General Service' : cat.label;
  return acc;
}, {});
