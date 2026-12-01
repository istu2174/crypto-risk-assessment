import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatUsd, formatPercent } from '../../utils/formatters.js';

/**
 * PortfolioComposition — pie chart komposisi aset by valueUsd.
 *
 * Props:
 *   assets: array { symbol, valueUsd, weight, riskLevel }
 */

// Warna pie — dimulai dari aksen lime, lalu warna yang tetap kebaca di latar gelap
const COLORS = [
  '#c6f36b', // aksen lime
  '#5eead4', // teal-300
  '#7dd3fc', // sky-300
  '#fcd34d', // amber-300
  '#f9a8d4', // pink-300
  '#fdba74', // orange-300
  '#a1a1aa', // zinc-400
  '#86efac', // green-300
];

// Custom tooltip — bikin display lebih informatif
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { symbol, valueUsd, weight } = payload[0].payload;
  return (
    <div className="rounded-xl border border-line bg-surface-2/95 px-3 py-2 text-sm backdrop-blur">
      <p className="font-semibold text-ink">{symbol}</p>
      <p className="text-ink/70">{formatUsd(valueUsd)}</p>
      <p className="text-muted">{formatPercent(weight)}</p>
    </div>
  );
}

export default function PortfolioComposition({ assets }) {
  if (!assets || assets.length === 0) {
    return (
      <div className="py-8 text-center text-muted">
        Belum ada data komposisi.
      </div>
    );
  }

  // Recharts butuh array dengan field konsisten — kita sediain `value` (dipakai PieChart)
  // dan field lain buat tooltip.
  const data = assets.map((a) => ({
    symbol: a.symbol,
    valueUsd: a.valueUsd,
    weight: a.weight,
    value: a.valueUsd, // Recharts default `dataKey`
  }));

  return (
    // height numerik + minWidth={0} di ResponsiveContainer ngilangin warning
    // "width(-1)/height(-1)" yang muncul saat container belum ke-ukur di frame pertama.
    <div className="w-full">
      <ResponsiveContainer width="100%" height={288} minWidth={0}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="symbol"
            cx="50%"
            cy="50%"
            outerRadius={90}
            innerRadius={45}
            paddingAngle={1}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="#111215" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            formatter={(value) => <span className="text-xs text-ink/80">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
