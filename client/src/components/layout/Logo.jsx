import { Link } from 'react-router-dom';

/**
 * Logo — brand mark (garis denyut di kotak gelap) + wordmark "CryptoRisk".
 * Dipakai di Navbar, Footer, Login, Dashboard. Default nge-link ke home.
 *
 * Props:
 *   to       : target link (default '/'); kalau null → render <span> (gak clickable)
 *   showText : tampilkan wordmark (default true)
 *   tone     : dipertahankan biar pemanggil lama gak error (tema sekarang selalu gelap)
 *   size     : 'sm' | 'md'
 */
export default function Logo({ to = '/', showText = true, size = 'md', className = '' }) {
  const box = size === 'sm' ? 'h-7 w-7 rounded-lg' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-[15px]' : 'text-base';

  const inner = (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`grid place-items-center border border-line bg-surface-2 ${box}`}>
        <svg
          viewBox="0 0 24 24"
          className={`${iconSize} text-accent`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 15h4l3-9 3 8 2-3h6" />
        </svg>
      </span>
      {showText && (
        <span className={`font-semibold tracking-tight text-ink ${textSize}`}>
          Crypto<span className="text-muted">Risk</span>
        </span>
      )}
    </span>
  );

  if (!to) return inner;
  return <Link to={to}>{inner}</Link>;
}
