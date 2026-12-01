/**
 * ConcentrationBadge — pill kelas konsentrasi portofolio (HHI).
 *
 * Beda dari RiskBadge: kelas HHI pakai istilah konsentrasi
 * (Terdiversifikasi / Moderat / Terkonsentrasi), BUKAN Low/Medium/High —
 * itu istilah buat risiko per aset, konsep beda.
 *
 * Nerima banyak bentuk input biar konsisten dari sumber manapun:
 *   - label kanonik  : 'Terdiversifikasi' | 'Moderat' | 'Terkonsentrasi' (scan baru)
 *   - enum kolom DB  : 'LOW' | 'MEDIUM' | 'HIGH' (scan lama dari history)
 * Semuanya dipetakan ke label Indonesia yang sama.
 */
const STYLES = {
  DIVERSIFIED: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/25',
  MODERATE: 'bg-amber-400/10 text-amber-300 ring-amber-400/25',
  CONCENTRATED: 'bg-rose-400/10 text-rose-300 ring-rose-400/25',
};

const LABELS = {
  DIVERSIFIED: 'Terdiversifikasi',
  MODERATE: 'Moderat',
  CONCENTRATED: 'Terkonsentrasi',
};

// Semua alias (enum DB, label kanonik) → key internal
const ALIASES = {
  LOW: 'DIVERSIFIED',
  TERDIVERSIFIKASI: 'DIVERSIFIED',
  MEDIUM: 'MODERATE',
  MODERAT: 'MODERATE',
  HIGH: 'CONCENTRATED',
  TERKONSENTRASI: 'CONCENTRATED',
};

export default function ConcentrationBadge({ level, className = '' }) {
  const key = ALIASES[String(level || '').toUpperCase()];
  const style = STYLES[key] || 'bg-surface-2 text-ink/80 ring-zinc-400/25';
  const label = LABELS[key] || 'Tidak diketahui';

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${style} ${className}`}
    >
      {label}
    </span>
  );
}
