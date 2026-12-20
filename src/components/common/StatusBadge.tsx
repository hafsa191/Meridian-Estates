import { CheckCircle2, Clock, AlertCircle, XCircle, Sparkles } from 'lucide-react';

const STATUS_MAP: Record<string, { color: string; bg: string; icon: 'check' | 'clock' | 'warn' | 'x' | 'ai' }> = {
  Available: { color: '#15803d', bg: '#f0fdf4', icon: 'check' },
  Confirmed: { color: '#15803d', bg: '#f0fdf4', icon: 'check' },
  Accepted: { color: '#15803d', bg: '#f0fdf4', icon: 'check' },
  Completed: { color: '#15803d', bg: '#f0fdf4', icon: 'check' },
  Shortlisted: { color: '#15803d', bg: '#f0fdf4', icon: 'check' },
  Final: { color: '#1d4ed8', bg: '#eff6ff', icon: 'ai' },
  Sold: { color: '#1d4ed8', bg: '#eff6ff', icon: 'check' },
  Rented: { color: '#0f766e', bg: '#f0fdfa', icon: 'check' },
  Pending: { color: '#b45309', bg: '#fffbeb', icon: 'clock' },
  'Pending Verification': { color: '#b45309', bg: '#fffbeb', icon: 'clock' },
  'Pending Confirmation': { color: '#b45309', bg: '#fffbeb', icon: 'clock' },
  Queued: { color: '#b45309', bg: '#fffbeb', icon: 'clock' },
  Rescheduled: { color: '#b45309', bg: '#fffbeb', icon: 'warn' },
  'Under Offer': { color: '#b45309', bg: '#fffbeb', icon: 'clock' },
  'Callback Requested': { color: '#b45309', bg: '#fffbeb', icon: 'warn' },
  'In Progress': { color: '#1d4ed8', bg: '#eff6ff', icon: 'ai' },
  Suggested: { color: '#475569', bg: '#f8fafc', icon: 'ai' },
  Rejected: { color: '#b91c1c', bg: '#fef2f2', icon: 'x' },
  Cancelled: { color: '#b91c1c', bg: '#fef2f2', icon: 'x' },
  Dismissed: { color: '#64748b', bg: '#f8fafc', icon: 'x' },
  Voicemail: { color: '#64748b', bg: '#f8fafc', icon: 'warn' },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] || { color: '#475569', bg: '#f8fafc', icon: 'clock' };

  const Icon =
    cfg.icon === 'check'
      ? CheckCircle2
      : cfg.icon === 'x'
      ? XCircle
      : cfg.icon === 'warn'
      ? AlertCircle
      : cfg.icon === 'ai'
      ? Sparkles
      : Clock;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0"
      style={{
        color: cfg.color,
        backgroundColor: cfg.bg,
        borderColor: `${cfg.color}25`,
      }}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
