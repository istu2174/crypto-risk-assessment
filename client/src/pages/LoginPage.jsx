import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useWallet } from '@solana/wallet-adapter-react';
import ConnectButton from '../features/wallet/ConnectButton.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import Spinner from '../components/Spinner.jsx';
import StaggerWords from '../components/motion/StaggerWords.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useLogin from '../hooks/useLogin.js';
import useMetaMaskLogin from '../hooks/useMetaMaskLogin.js';

/**
 * LoginPage — gerbang masuk app (tema terang ala Apple). Dua jalur:
 *   - Solana (Phantom): wallet-adapter → sign → verify
 *   - Ethereum (MetaMask): window.ethereum (EIP-6963) → personal_sign → verify
 *
 * Sukses → AuthContext authenticated → redirect /dashboard.
 * Warna tombol ngikutin brand wallet: Phantom ungu, MetaMask oranye.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const { connected, publicKey } = useWallet();
  const { isAuthenticated } = useAuth();
  const { login, isLoading, error } = useLogin();
  const {
    login: loginMetaMask,
    isLoading: mmLoading,
    error: mmError,
  } = useMetaMaskLogin();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSignIn = async () => {
    const ok = await login();
    if (ok) navigate('/dashboard', { replace: true });
  };

  const handleSignInMetaMask = async () => {
    const ok = await loginMetaMask();
    if (ok) navigate('/dashboard', { replace: true });
  };

  return (
    <div className="relative overflow-hidden">
      {/* Latar: kisi tipis (sama kayak hero halaman publik lain) */}
      <div aria-hidden className="absolute inset-0 z-0 bg-grid" />

      <div className="relative z-10 mx-auto flex max-w-md flex-col items-center px-4 py-24 sm:py-28">
        <div className="w-full text-center">
          <h1 className="text-4xl font-semibold tracking-[-0.02em] text-ink">
            <StaggerWords text="Masuk ke" delay={0.05} />{' '}
            <StaggerWords
              text="CryptoRisk"
              delay={0.25}
              wordClassName="text-muted"
            />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 text-lg text-muted"
          >
            Hubungkan wallet untuk mulai menilai risiko portofolio.
          </motion.p>
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 w-full space-y-4 rounded-2xl border border-line bg-surface/90 p-6 shadow-2xl shadow-black/50 backdrop-blur-xl"
        >
          {/* Jalur 1: Solana (Phantom) */}
          <ConnectButton />

          {connected && publicKey && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSignIn}
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading && <Spinner size="sm" className="text-accent-ink" />}
              {isLoading ? 'Verifying signature...' : 'Sign In with Solana'}
            </motion.button>
          )}

          {error && <ErrorAlert error={error} />}

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs text-dim">atau</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          {/* Jalur 2: Ethereum (MetaMask) */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSignInMetaMask}
            disabled={mmLoading}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm font-medium text-ink transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:border-[#f6851b]/50"
          >
            {mmLoading ? <Spinner size="sm" className="text-ink" /> : <span className="h-2 w-2 rounded-full bg-[#f6851b]" />}
            {mmLoading ? 'Verifying signature...' : 'Sign In with MetaMask'}
          </motion.button>

          {mmError && <ErrorAlert error={mmError} />}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mt-6 text-center text-xs text-dim"
        >
          Login pakai Phantom (Solana) atau MetaMask (Ethereum). Tiap wallet =
          akun terpisah.
        </motion.p>
      </div>
    </div>
  );
}
