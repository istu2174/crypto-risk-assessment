import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { interpretHhi, HHI_LEVELS } from '../utils/riskRules.js';
import { formatNumber, formatPercent } from '../utils/formatters.js';
import PortfolioComposition from '../features/risk-assessment/PortfolioComposition.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

/**
 * CompositionPage (spec §7.5) — analisa konsentrasi portofolio (HHI).
 *   - AllocationChart   : donut alokasi (reuse PortfolioComposition)
 *   - HHIScoreCard      : nilai HHI + interpretasi
 *   - HHIFormulaDisplay : rumus + perhitungan nyata dari portofolio user (PRIORITAS)
 *   - ConcentrationTable: kontribusi tiap aset (weight & weight²)
 */
export default function CompositionPage() {
  const { selectedScan, loading, error } = usePortfolio();
  const assets = useMemo(
    () => selectedScan?.assetSnapshots || [],
    [selectedScan],
  );

  // Hitung ulang weight & kontribusi HHI dari valueUsd biar derivasinya transparan
  const { rows, hhi } = useMemo(() => {
    const total = assets.reduce((s, a) => s + (a.valueUsd || 0), 0);
    if (total <= 0) return { rows: [], hhi: 0 };
    const r = assets
      .map((a) => {
        const weight = a.valueUsd / total;
        return {
          symbol: a.symbol,
          coingeckoId: a.coingeckoId,
          valueUsd: a.valueUsd,
          weight,
          contribution: weight * weight, // wᵢ²
        };
      })
      .sort((x, y) => y.weight - x.weight);
    const sum = r.reduce((s, x) => s + x.contribution, 0);
    return { rows: r, hhi: sum };
  }, [assets]);

  if (loading && !selectedScan) return <LoadingState message="Memuat komposisi…" />;
  if (error && !selectedScan) return <ErrorState error={error} />;
  if (!selectedScan) {
    return (
      <EmptyState
        title="Belum ada portofolio"
        message="Jalankan scan di Dashboard dulu untuk melihat komposisi."
        action={
          <Link
            to="/dashboard"
            className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-ink hover:bg-accent-hover"
          >
            Ke Dashboard
          </Link>
        }
      />
    );
  }

  const interp = interpretHhi(hhi);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Komposisi & Konsentrasi
        </h1>
        <p className="mt-1 text-sm text-muted">
          Seberapa terdiversifikasi portofolio, diukur dengan Herfindahl-Hirschman
          Index (HHI).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Donut */}
        <div className="rounded-2xl border border-line bg-surface p-6 lg:col-span-2">
          <h2 className="mb-2 text-sm font-semibold text-ink">
            Alokasi Aset
          </h2>
          <PortfolioComposition assets={assets} />
        </div>

        {/* HHI score card */}
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-sm font-semibold text-ink">Skor HHI</h2>
          <div className="mt-4 flex items-end gap-2">
            <span className="font-mono text-5xl font-medium tracking-tight text-ink">
              {formatNumber(hhi, 4)}
            </span>
          </div>
          <span className={`mt-2 inline-block text-sm font-semibold ${interp.color}`}>
            {interp.label}
          </span>

          <div className="mt-5 space-y-2 border-t border-line pt-4">
            {HHI_LEVELS.slice().reverse().map((l) => (
              <div
                key={l.label}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm ${
                  l.label === interp.label ? 'bg-surface-2' : ''
                }`}
              >
                <span className={`font-medium ${l.color}`}>{l.label}</span>
                <span className="font-mono text-xs text-muted">{l.range}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* HHI Formula Display — PRIORITAS spec */}
      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-sm font-semibold text-ink">
          Bagaimana HHI Dihitung
        </h2>
        <p className="mt-1 text-sm text-muted">
          HHI adalah jumlah kuadrat bobot tiap aset. Bobot = nilai aset ÷ total
          nilai portofolio.
        </p>

        <div className="mt-4 rounded-2xl bg-surface-2 px-5 py-4 text-center">
          <code className="text-accent">HHI = Σ (wᵢ)²</code>
        </div>

        {/* Perhitungan nyata */}
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
          <table className="min-w-full divide-y divide-line text-sm">
            <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Aset</th>
                <th className="px-4 py-2.5 text-right font-medium">Bobot (wᵢ)</th>
                <th className="px-4 py-2.5 text-right font-medium">wᵢ²</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.coingeckoId || r.symbol}>
                  <td className="px-4 py-2.5 font-medium text-ink">
                    {r.symbol}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-ink/70">
                    {formatPercent(r.weight)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-ink/70">
                    {formatNumber(r.contribution, 4)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-line bg-surface-2">
                <td className="px-4 py-3 font-semibold text-ink" colSpan={2}>
                  Total (HHI)
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-accent">
                  {formatNumber(hhi, 4)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
