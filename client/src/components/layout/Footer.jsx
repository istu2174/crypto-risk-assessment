import { Link } from 'react-router-dom';

/**
 * Footer — latar gelap, teks kecil, garis halus,
 * grup link, lalu fine-print copyright + disclaimer di bawah.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-bg text-[13px] text-muted">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand + deskripsi */}
          <div className="space-y-3">
            <p className="font-semibold text-ink">
              Crypto<span className="text-muted">Risk</span>
            </p>
            <p className="max-w-xs leading-relaxed">
              Sistem penilaian risiko portofolio cryptocurrency berbasis web
              menggunakan metode Rule-Based Classification.
            </p>
          </div>

          {/* Navigasi */}
          <div>
            <h4 className="mb-3 font-semibold text-ink">Navigasi</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="transition-colors hover:text-accent">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-accent">
                  About
                </Link>
              </li>
              <li>
                <Link to="/system" className="transition-colors hover:text-accent">
                  Tentang Sistem
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-accent">
                  Launch App
                </Link>
              </li>
            </ul>
          </div>

          {/* Perusahaan */}
          <div>
            <h4 className="mb-3 font-semibold text-ink">Perusahaan</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="transition-colors hover:text-accent">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link to="/system" className="transition-colors hover:text-accent">
                  Cara Kerja
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-accent">
                  Mulai Sekarang
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 text-[12px] text-dim sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} CryptoRisk. Seluruh hak cipta dilindungi.</p>
          <p>Informasi pada situs ini bukan merupakan nasihat finansial.</p>
        </div>
      </div>
    </footer>
  );
}
