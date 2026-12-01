import { useNavigate } from 'react-router-dom';
import RiskBadge from '../../components/RiskBadge.jsx';
import ChainIcon from '../../components/common/ChainIcon.jsx';
import ValueDisplay from '../../components/common/ValueDisplay.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

/**
 * AssetTable — tabel aset hasil klasifikasi (spec §7.3).
 * Kolom: koin | chain | value | market cap | vol 24h | volatilitas | likuiditas | risk
 * Klik row → halaman Coin Detail (/coin/:coingeckoId).
 *
 * Props:
 *   assets: array assetSnapshots (getScanDetail) atau classifiedAssets (triggerScan)
 */
const TH = 'px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-wider text-dim';

export default function AssetTable({ assets }) {
  const navigate = useNavigate();

  if (!assets || assets.length === 0) {
    return <EmptyState title="Tidak ada aset terklasifikasi" />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      {/* min-w-[800px]: 8 kolom butuh ruang; kalau viewport sempit → scroll
          horizontal (bukan kolom saling himpit / kepotong). */}
      <table className="w-full min-w-[800px] divide-y divide-line">
        <thead className="bg-surface-2">
          <tr>
            <th className={`${TH} text-left`}>Aset</th>
            <th className={`${TH} text-center`}>Chain</th>
            <th className={`${TH} text-right`}>Value</th>
            <th className={`${TH} text-right`}>Market Cap</th>
            <th className={`${TH} text-right`}>Vol 24h</th>
            <th className={`${TH} text-right`}>Volatilitas</th>
            <th className={`${TH} text-right`}>Likuiditas</th>
            <th className={`${TH} text-center`}>Risk</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {assets.map((a) => (
            <tr
              key={a.id || a.coingeckoId}
              onClick={() => a.coingeckoId && navigate(`/coin/${a.coingeckoId}`)}
              className="cursor-pointer transition-colors hover:bg-surface-2"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {a.image && (
                    <img src={a.image} alt="" className="h-7 w-7 rounded-full" />
                  )}
                  <div>
                    <div className="text-sm font-semibold text-ink">
                      {a.symbol}
                    </div>
                    <div className="text-xs text-muted">{a.name}</div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-center">
                <ChainIcon chain={a.chainType} size="sm" />
              </td>
              <td className="px-4 py-3 text-right text-sm font-medium text-ink">
                <ValueDisplay value={a.valueUsd} type="currency" />
              </td>
              <td className="px-4 py-3 text-right text-sm text-ink/70">
                <ValueDisplay value={a.marketCap} type="compact" />
              </td>
              <td className="px-4 py-3 text-right text-sm text-ink/70">
                <ValueDisplay value={a.volume24h} type="compact" />
              </td>
              <td className="px-4 py-3 text-right text-sm text-ink/70">
                <ValueDisplay value={a.volatility ?? a.volatility30d} type="percent" />
              </td>
              <td className="px-4 py-3 text-right text-sm text-ink/70">
                <ValueDisplay value={a.liquidityRatio} type="percent" />
              </td>
              <td className="px-4 py-3 text-center">
                <RiskBadge level={a.riskLevel} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
