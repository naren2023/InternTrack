const STATUS_STYLES = {
  Applied: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Shortlisted: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  Interview: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Selected: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

const DOT_STYLES = {
  Applied: 'bg-blue-500',
  Shortlisted: 'bg-violet-500',
  Interview: 'bg-amber-500',
  Rejected: 'bg-rose-500',
  Selected: 'bg-emerald-500',
};

export default function StatusBadge({ status }) {
  const badgeStyle = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  const dotStyle = DOT_STYLES[status] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${badgeStyle}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />
      {status}
    </span>
  );
}
