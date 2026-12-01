import { motion } from 'motion/react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { shortenAddress } from '../../utils/formatters.js';

/**
 * ConnectButton — pakai useWallet + useWalletModal, gak pakai <WalletMultiButton>
 * dari adapter-react-ui supaya styling-nya konsisten sama Tailwind kita.
 */
export default function ConnectButton({ onDisconnect }) {
  const { connected, publicKey, disconnect, connecting } = useWallet();
  const { setVisible } = useWalletModal();

  const handleClick = () => {
    if (connected) {
      disconnect();
      onDisconnect?.();
    } else {
      setVisible(true);
    }
  };

  const label = connecting
    ? 'Connecting...'
    : connected && publicKey
      ? `${shortenAddress(publicKey.toBase58())} · Disconnect`
      : 'Connect Phantom';

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      disabled={connecting}
      className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm font-medium text-ink transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:border-[#ab9ff2]/50"
    >
      <span className="h-2 w-2 rounded-full bg-[#ab9ff2]" />
      {label}
    </motion.button>
  );
}
