/**
 * EmptyState — ditampilkan saat tidak ada data (bukan error).
 *
 * Props:
 *   title   : judul singkat
 *   message : penjelasan
 *   icon    : node ikon (opsional)
 *   action  : node tombol/link (opsional)
 */
export default function EmptyState({ title = 'Belum ada data', message, icon, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-surface-2 text-dim">
          {icon}
        </div>
      )}
      <p className="font-semibold text-ink">{title}</p>
      {message && <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
