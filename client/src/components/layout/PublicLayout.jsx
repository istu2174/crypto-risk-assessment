import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import AnimatedOutlet from '../motion/AnimatedOutlet.jsx';

/**
 * PublicLayout — shell buat halaman publik (Home, About, Login).
 * Tema gelap: latar near-black dari token --color-bg
 * (didefinisikan di index.css), teks terang (token ink).
 * Navbar (sticky translucent) + konten (AnimatedOutlet, ada transisi
 * fade+blur tiap pindah halaman) + Footer.
 */
export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-ink antialiased">
      <Navbar />
      <main className="flex-1">
        <AnimatedOutlet />
      </main>
      <Footer />
    </div>
  );
}
