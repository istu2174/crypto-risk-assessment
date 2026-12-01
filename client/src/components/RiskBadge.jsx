/**
 * RiskBadge — pill warna sesuai level risk.
 * Backend balikin level dalam UPPERCASE (LOW/MEDIUM/HIGH) — kita normalize.
 */
const STYLES = {
  LOW: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/25',
  MEDIUM: 'bg-amber-400/10 text-amber-300 ring-amber-400/25',
  HIGH: 'bg-rose-400/10 text-rose-300 ring-rose-400/25',
};

const LABELS = {
  LOW: 'Low Risk',
  MEDIUM: 'Medium Risk',
  HIGH: 'High Risk',
};

export default function RiskBadge({ level, className = '' }) {
  const normalized = String(level || '').toUpperCase();
  const style = STYLES[normalized] || 'bg-surface-2 text-ink/80 ring-zinc-400/25';
  const label = LABELS[normalized] || normalized || 'Unknown';

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${style} ${className}`}
    >
      {label}
    </span>
  );
}
