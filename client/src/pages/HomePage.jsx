import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../context/AuthContext.jsx';
import AnimatedNumber from '../components/motion/AnimatedNumber.jsx';
import StaggerWords from '../components/motion/StaggerWords.jsx';

// Scene 3D di-lazy-load: three.js lumayan besar, jadi dipisah dari bundle
// utama biar halaman tetap cepat kebuka (3D nyusul setelahnya).
const HeroScene = lazy(() => import('../components/three/HeroScene.jsx'));

/**
 * HomePage — landing page tema gelap ala dashboard web3:
 * latar kisi tipis + koin 3D mengambang, kartu "hasil scan" bergaya terminal,
 * angka pakai font mono, satu warna aksen (lime) untuk aksi utama.
 */

const RISK_VARS = [
  {
    code: 'MCAP',
    title: 'Market Cap',
    desc: 'Semakin kecil kapitalisasi pasar, semakin tinggi risiko aset.',
    icon: 'M3 3v18h18 M7 14l3-3 3 3 5-6',
  },
  {
    code: 'VOL24',
    title: 'Volume 24 Jam',
    desc: 'Likuiditas pasar. Volume rendah = susah keluar tanpa banting harga.',
    icon: 'M3 12h4l3 8 4-16 3 8h4',
  },
  {
    code: 'σ30D',
    title: 'Volatilitas 30 Hari',
    desc: 'Standar deviasi return harian. Makin fluktuatif, makin berisiko.',
    icon: 'M3 17l6-6 4 4 8-8',
  },
  {
    code: 'LIQ',
    title: 'Rasio Likuiditas',
    desc: 'Volume dibagi market cap. Rasio kecil menandakan exit yang sulit.',
    icon: 'M12 2v20 M5 9l7-7 7 7',
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Hubungkan Wallet',
    desc: 'Connect Phantom (Solana) atau MetaMask (Ethereum), atau pantau address publik tanpa login.',
  },
  {
    n: '02',
    title: 'Scan Portofolio',
    desc: 'Sistem mengambil holdings on-chain & data pasar real-time dari CoinGecko.',
  },
  {
    n: '03',
    title: 'Lihat Klasifikasi',
    desc: 'Tiap aset diberi label Low / Medium / High beserta skor risiko & konsentrasi portofolio (HHI).',
  },
];

// Sumber data + warna brand masing-masing (buat titik kecil di depan nama)
const DATA_SOURCES = [
  { name: 'CoinGecko', color: '#8bc53f' },
  { name: 'Helius', color: '#e8431f' },
  { name: 'Alchemy', color: '#363ff9' },
  { name: 'Blockstream', color: '#00c3ff' },
  { name: 'Phantom', color: '#ab9ff2' },
  { name: 'MetaMask', color: '#f6851b' },
  { name: 'Solana', color: '#14f195' },
  { name: 'Ethereum', color: '#627eea' },
  { name: 'Bitcoin', color: '#f7931a' },
];

// Contoh hasil scan di kartu hero (data ilustrasi, bukan scan sungguhan).
// Skor portofolio = rata-rata tertimbang: 0.3·1 + 0.4·7 + 0.3·11 = 6.4; HHI = 0.3² + 0.4² + 0.3² = 0.34
const SAMPLE_ASSETS = [
  { symbol: 'BTC', chain: 'Bitcoin', share: '30%', score: 1, level: 'Low' },
  { symbol: 'SOL', chain: 'Solana', share: '40%', score: 7, level: 'Medium' },
  { symbol: 'PEPE', chain: 'Ethereum', share: '30%', score: 11, level: 'High' },
];

const LEVEL_STYLE = {
  Low: 'text-emerald-300 bg-emerald-400/10',
  Medium: 'text-amber-300 bg-amber-400/10',
  High: 'text-rose-300 bg-rose-400/10',
};

/* ── Variants animasi reusable ───────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const staggerParent = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

/** Bar skor 0–12 dalam bentuk 12 sel: zona hijau (0–4), kuning (5–8), merah (9–12). */
function ScoreCells({ score }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => {
        const zone = i < 4 ? 'bg-emerald-400' : i < 8 ? 'bg-amber-400' : 'bg-rose-400';
        return (
          <motion.span
            key={i}
            initial={{ opacity: 0.15 }}
            animate={{ opacity: i < Math.round(score) ? 1 : 0.15 }}
            transition={{ delay: 0.9 + i * 0.05, duration: 0.3 }}
            className={`h-2 flex-1 rounded-sm ${zone}`}
          />
        );
      })}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">{children}</p>
  );
}

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const reduceMotion = useReducedMotion();
  const ctaTo = isAuthenticated ? '/dashboard' : '/login';
  const ctaLabel = isAuthenticated ? 'Buka Dashboard' : 'Mulai scan wallet';

  return (
    <>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden px-4 pb-24 pt-16 text-center sm:px-6 sm:pt-24">
        {/* Layer 0 — kisi tipis yang memudar ke pinggir */}
        <div aria-hidden className="absolute inset-0 z-0 bg-grid" />

        {/* Layer 1 — scene 3D (layar ≥1024px; HP & tablet cukup kisi biar enteng) */}
        {!reduceMotion && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-[1] hidden h-[640px] lg:block"
          >
            <Suspense fallback={null}>
              <HeroScene />
            </Suspense>
          </div>
        )}

        {/* Layer 2 — konten */}
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 font-mono text-xs text-muted backdrop-blur"
          >
            <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />
            Rule-based · Solana / Ethereum / Bitcoin
          </motion.p>

          <h1 className="mx-auto mt-6 max-w-4xl text-5xl font-semibold leading-[1.04] text-ink sm:text-7xl">
            <StaggerWords text="Risiko portofolio kripto," delay={0.1} />
            <br />
            <StaggerWords text="terukur per aset." delay={0.4} wordClassName="text-muted" />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted"
          >
            Hubungkan wallet, lalu sistem menilai tiap aset dari market cap,
            volume, volatilitas, dan likuiditas, dan memberi label Low, Medium,
            atau High.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to={ctaTo}
              className="inline-flex h-11 items-center rounded-full bg-accent px-6 text-[15px] font-medium text-accent-ink transition-colors hover:bg-accent-hover active:translate-y-px"
            >
              {ctaLabel}
            </Link>
            <Link
              to="/about"
              className="group inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface/60 px-6 text-[15px] font-medium text-ink backdrop-blur transition-colors hover:border-ink/25"
            >
              Pelajari metode
              <span className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
            </Link>
          </motion.div>
        </div>

        {/* Kartu contoh hasil scan — gaya panel terminal */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto mt-16 max-w-xl overflow-hidden rounded-2xl border border-line bg-surface/90 text-left shadow-2xl shadow-black/60 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3 font-mono text-xs text-dim">
            <span>scan · 0x7a3f…c91e</span>
            <span className="flex items-center gap-1.5 text-accent">
              <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />
              selesai
            </span>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted">Risiko portofolio</p>
                <p className="mt-2 font-mono text-5xl font-medium tracking-tight text-ink">
                  6.4<span className="text-xl text-dim"> / 12</span>
                </p>
              </div>
              <span className="rounded-md bg-amber-400/10 px-2 py-1 font-mono text-xs font-medium text-amber-300">
                MEDIUM
              </span>
            </div>
            <div className="mt-4">
              <ScoreCells score={6.4} />
            </div>

            <table className="mt-6 w-full text-sm">
              <thead>
                <tr className="font-mono text-[11px] uppercase tracking-wider text-dim">
                  <th className="pb-2 text-left font-normal">Aset</th>
                  <th className="pb-2 text-right font-normal">Porsi</th>
                  <th className="pb-2 text-right font-normal">Skor</th>
                  <th className="pb-2 text-right font-normal">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-t border-line">
                {SAMPLE_ASSETS.map((a) => (
                  <tr key={a.symbol}>
                    <td className="py-2.5">
                      <span className="font-medium text-ink">{a.symbol}</span>
                      <span className="ml-2 text-xs text-dim">{a.chain}</span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-muted">{a.share}</td>
                    <td className="py-2.5 text-right font-mono text-ink">{a.score}</td>
                    <td className="py-2.5 text-right">
                      <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${LEVEL_STYLE[a.level]}`}>
                        {a.level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
              <span className="text-muted">Konsentrasi (HHI)</span>
              <span className="font-mono text-ink">
                0.34 <span className="text-rose-300">· Terkonsentrasi</span>
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ============ SUMBER DATA ============ */}
      <section className="border-y border-line bg-surface/50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6 sm:px-6">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-dim">Data dari</span>
          {DATA_SOURCES.map(({ name, color }) => (
            <span
              key={name}
              className="flex items-center gap-2 whitespace-nowrap text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* ============ STATS ============ */}
      <section className="px-4 py-20 sm:px-6">
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-15%' }}
          className="mx-auto grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4"
        >
          {[
            { value: 3, label: 'Blockchain didukung' },
            { value: 4, label: 'Variabel risiko' },
            { value: 12, label: 'Skor maksimum' },
            { value: null, text: 'Live', label: 'Harga dari CoinGecko' },
          ].map((stat) => (
            <motion.div key={stat.label} variants={fadeUp} className="bg-bg px-6 py-8">
              <div className="font-mono text-4xl font-medium tracking-tight text-ink">
                {stat.value !== null ? <AnimatedNumber value={stat.value} /> : stat.text}
              </div>
              <div className="mt-2 text-sm text-muted">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ============ EMPAT VARIABEL ============ */}
      <section className="px-4 py-24 sm:px-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-15%' }}
          className="mx-auto max-w-5xl"
        >
          <SectionLabel>Cara menilai</SectionLabel>
          <h2 className="mt-3 max-w-2xl text-4xl font-semibold text-ink sm:text-5xl">
            Empat variabel, satu skor risiko.
          </h2>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Tiap aset dinilai 0–3 poin per variabel. Totalnya menentukan apakah
            aset tergolong Low, Medium, atau High risk.
          </p>
        </motion.div>

        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-10%' }}
          className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {RISK_VARS.map((v) => (
            <motion.div
              key={v.title}
              variants={fadeUp}
              className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-colors duration-200 hover:border-ink/20"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface-2 text-accent">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={v.icon} />
                  </svg>
                </span>
                <span className="font-mono text-[11px] text-dim">{v.code}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-ink">{v.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{v.desc}</p>
              {/* Skala poin 0–3 per variabel */}
              <div className="mt-5 flex items-center gap-1 font-mono text-[11px] text-dim">
                {[0, 1, 2, 3].map((p) => (
                  <span
                    key={p}
                    className="grid h-6 flex-1 place-items-center rounded border border-line transition-colors group-hover:border-ink/15"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ============ CARA KERJA ============ */}
      <section className="border-t border-line px-4 py-24 sm:px-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-15%' }}
          className="mx-auto max-w-5xl"
        >
          <SectionLabel>Alur</SectionLabel>
          <h2 className="mt-3 text-4xl font-semibold text-ink sm:text-5xl">Tiga langkah saja.</h2>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Dari connect wallet sampai hasil klasifikasi, semuanya otomatis.
          </p>
        </motion.div>

        <motion.ol
          variants={staggerParent}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-10%' }}
          className="mx-auto mt-12 grid max-w-5xl gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3"
        >
          {STEPS.map((s) => (
            <motion.li key={s.n} variants={fadeUp} className="bg-bg p-7 transition-colors hover:bg-surface">
              <span className="font-mono text-sm text-accent">{s.n}</span>
              <h3 className="mt-6 text-xl font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
            </motion.li>
          ))}
        </motion.ol>
      </section>

      {/* ============ CTA ============ */}
      <section className="px-4 pb-24 sm:px-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-15%' }}
          className="relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface px-6 py-16 text-center sm:px-12"
        >
          <div aria-hidden className="absolute inset-0 bg-grid opacity-70" />
          <div className="relative">
            <h2 className="text-4xl font-semibold text-ink sm:text-5xl">
              Siap menilai portofolio kamu?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
              Coba langsung dengan portofolio demo, atau hubungkan wallet
              sendiri. Tidak perlu top-up apa pun.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={ctaTo}
                className="inline-flex h-11 items-center rounded-full bg-accent px-6 text-[15px] font-medium text-accent-ink transition-colors hover:bg-accent-hover active:translate-y-px"
              >
                {ctaLabel}
              </Link>
              <Link
                to="/about"
                className="group inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-6 text-[15px] font-medium text-ink transition-colors hover:border-ink/25"
              >
                Pelajari metode
                <span className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
