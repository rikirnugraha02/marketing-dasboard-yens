export const formatIDR = (value) => {
  if (value === undefined || value === null) return "Rp 0";
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value);
};

export const formatIDRShort = (value) => {
  if (!value) return "Rp 0";
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1)} M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} Jt`;
  }
  if (value >= 1_000) {
    return `Rp ${(value / 1_000).toFixed(0)} Rb`;
  }
  return `Rp ${value}`;
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) + " WIB";
  } catch {
    return dateStr;
  }
};

export const formatDateOnly = (dateStr) => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
};

export const getStatusBadgeStyle = (status) => {
  switch (status) {
    case 'Approved':
    case 'Published':
    case 'Published/Done':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20';
    case 'Scheduled':
      return 'bg-teal-50 text-teal-700 border-teal-200 ring-teal-600/20';
    case 'Need Approval':
      return 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20 animate-pulse';
    case 'Revision':
      return 'bg-amber-100 text-amber-800 border-amber-300 ring-amber-700/20';
    case 'In Progress':
    case 'In Production':
    case 'Briefed':
    case 'Briefing':
    case 'Draft Review':
      return 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20';
    case 'Idea':
      return 'bg-slate-100 text-slate-700 border-slate-300 ring-slate-500/20';
    case 'Slot Empty':
    case 'Overdue':
    case 'Blocked':
      return 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20';
    case 'Planning':
      return 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/20';
    case 'Active':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20';
    case 'Completed':
      return 'bg-slate-100 text-slate-700 border-slate-300 ring-slate-500/20';
    case 'Paused':
      return 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-600/20';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-500/20';
  }
};

export const PERIOD_OPTIONS = [
  { value: 'all', label: 'Semua Periode' },
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-12', label: 'Desember 2026' },
  { value: '2027-01', label: 'Januari 2027' },
  { value: '2027-02', label: 'Februari 2027' },
  { value: '2027-03', label: 'Maret 2027' },
  { value: '2027-04', label: 'April 2027' },
  { value: '2027-05', label: 'Mei 2027' },
  { value: '2027-06', label: 'Juni 2027' },
];

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const formatPeriodLabel = (period) => {
  if (!period || period === 'all') return 'Semua Periode';
  const [year, month] = period.split('-');
  const mIdx = parseInt(month, 10) - 1;
  if (isNaN(mIdx) || mIdx < 0 || mIdx > 11) return period;
  return `${MONTH_NAMES_ID[mIdx]} ${year}`;
};

// Returns true if the campaign date range overlaps the given 'YYYY-MM' month
export const campaignMatchesPeriod = (campaign, period) => {
  if (!period || period === 'all') return true;
  if (!campaign.periodStart || !campaign.periodEnd) return true;
  const monthStart = `${period}-01`;
  const [y, m] = period.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const monthEnd = `${period}-${String(lastDay).padStart(2, '0')}`;
  return campaign.periodStart <= monthEnd && campaign.periodEnd >= monthStart;
};

export const getPriorityBadgeStyle = (priority) => {
  switch (priority) {
    case 'Urgent':
    case 'High':
      return 'bg-red-50 text-red-600 border-red-200';
    case 'Medium':
      return 'bg-amber-50 text-amber-600 border-amber-200';
    case 'Low':
      return 'bg-slate-100 text-slate-600 border-slate-200';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};
