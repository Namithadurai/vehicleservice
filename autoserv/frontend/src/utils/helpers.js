export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export const fmtCurrency = (n) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export const statusBadgeClass = (s) => ({
  'Booking Received': 'badge-blue',
  'Under Inspection': 'badge-amber',
  'Work In Progress': 'badge-amber',
  'Quality Check':    'badge-purple',
  'Ready for Delivery':'badge-green',
  'Delivered':        'badge-green',
}[s] || 'badge-gray');

export const payBadgeClass = (s) =>
  s === 'Paid' ? 'badge-green' : s === 'Partial' ? 'badge-amber' : 'badge-red';

export const STATUS_STEPS = [
  'Booking Received','Under Inspection','Work In Progress',
  'Quality Check','Ready for Delivery','Delivered',
];

export const STATUS_ICONS = ['📨','🔍','🔧','✅','🚗','🏁'];
