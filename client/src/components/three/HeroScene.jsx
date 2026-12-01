import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, Environment, Lightformer } from '@react-three/drei';
import { COINS } from './coinLogos.js';

const CAMERA_Z = 9;

/**
 * HeroScene — latar 3D landing page: koin kripto metalik (BTC, ETH, SOL,
 * USDT, BNB, DOGE, XRP, ADA, LINK, LTC) yang ngambang, muter pelan, dan ikut
 * "noleh" ngikutin gerakan mouse (parallax).
 *
 * Teknologi: Three.js lewat @react-three/fiber (renderer React untuk WebGL).
 *
 * Keputusan teknis:
 *   - Logo koin asli (path SVG dari Simple Icons, lihat coinLogos.js)
 *     digambar ke <canvas> 2D lalu dijadikan tekstur (CanvasTexture)
 *     → gak perlu download gambar/asset eksternal.
 *   - Lighting pakai <Environment> berisi Lightformer (panel cahaya
 *     prosedural) → refleksi metalik tanpa fetch file HDRI dari internet.
 *   - Canvas transparan (alpha) supaya nyatu sama background halaman.
 *   - Komponen ini di-lazy-load dari HomePage biar bundle awal tetap kecil.
 */

/* ── Tekstur muka koin ─────────────────────────────────────────────
   Canvas 512×512: lingkaran warna dasar → logo (Path2D dari viewBox 24×24,
   diskalakan ke tengah) → ring tipis di pinggir. */
function makeFaceTexture(coin) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  // Warna dasar muka
  ctx.fillStyle = coin.face;
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();

  // Logo: skala viewBox 24 → (size × scale), lalu ditaruh di tengah
  const s = (size * coin.scale) / 24;
  ctx.save();
  ctx.translate(c - 12 * s, c - 12 * s);
  ctx.scale(s, s);
  if (Array.isArray(coin.icon)) {
    const g = ctx.createLinearGradient(0, 24, 24, 0);
    g.addColorStop(0, coin.icon[0]);
    g.addColorStop(1, coin.icon[1]);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = coin.icon;
  }
  ctx.fill(new Path2D(coin.path));
  ctx.restore();

  // Ring tipis di pinggir muka (detail emboss)
  ctx.strokeStyle = coin.ring;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(c, c, c - 22, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/* ── Satu koin 3D ──────────────────────────────────────────────────
   Badan = silinder metalik warna brand. Muka depan/belakang = lingkaran
   bertekstur logo, ditempel tipis di atas permukaan.
   Muka belakang diputar 180° biar logonya gak mirror. */
function Coin({ coin, spinSpeed = 0.3, ...groupProps }) {
  const spinRef = useRef();
  const faceTexture = useMemo(() => makeFaceTexture(coin), [coin]);

  // Idle spin pelan di sumbu vertikal — muka & sisi koin gantian kelihatan
  useFrame((_, delta) => {
    if (spinRef.current) spinRef.current.rotation.y += delta * spinSpeed;
  });

  // emissiveMap = tekstur yang sama → logo tetap kebaca walau halaman gelap
  // dan muka koin lagi gak kena cahaya langsung.
  const faceMaterialProps = {
    map: faceTexture,
    emissiveMap: faceTexture,
    emissive: '#ffffff',
    emissiveIntensity: 0.3,
    metalness: 0.25,
    roughness: 0.4,
  };

  return (
    <group {...groupProps}>
      <group ref={spinRef}>
        {/* Badan koin (silinder, sumbu diputar biar muka hadap kamera) */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1, 1, 0.16, 72]} />
          <meshStandardMaterial color={coin.body} metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Muka depan */}
        <mesh position={[0, 0, 0.082]}>
          <circleGeometry args={[0.95, 72]} />
          <meshStandardMaterial {...faceMaterialProps} />
        </mesh>
        {/* Muka belakang (rotasi 180° supaya logo gak kebalik) */}
        <mesh position={[0, 0, -0.082]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.95, 72]} />
          <meshStandardMaterial {...faceMaterialProps} />
        </mesh>
      </group>
    </group>
  );
}

/* ── Rig parallax ──────────────────────────────────────────────────
   Seluruh isi scene dibungkus group yang rotasinya ngikutin posisi
   mouse di window (di-lerp pakai damp biar halus). Listener dipasang
   di window karena canvas-nya pointer-events: none. */
function ParallaxRig({ children, enabled = true }) {
  const ref = useRef();
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return undefined;
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1; // -1..1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const targetY = pointer.current.x * 0.22;
    const targetX = pointer.current.y * 0.12;
    ref.current.rotation.y = THREE.MathUtils.damp(
      ref.current.rotation.y,
      targetY,
      3.5,
      delta,
    );
    ref.current.rotation.x = THREE.MathUtils.damp(
      ref.current.rotation.x,
      targetX,
      3.5,
      delta,
    );
  });

  return <group ref={ref}>{children}</group>;
}

/* ── Isi scene ─────────────────────────────────────────────────────
   Posisi & ukuran koin dihitung PROPORSIONAL terhadap viewport 3D
   (lebar area yang kelihatan kamera), bukan angka mati — jadi di layar
   lebar koin tetap di pinggir (gak nutupin headline), dan di layar
   sempit koin otomatis mengecil. */
function SceneContent({ animated }) {
  const { width: vw, height: vh } = useThree((state) => state.viewport);
  const canvasPx = useThree((state) => state.size.width);
  const k = Math.min(vw * 0.082, 1.35); // ukuran dasar koin

  // [kode koin, x, y, z, skala, kecepatan spin]
  // x/y = posisi di LAYAR dalam proporsi canvas (-0.5..0.5). Area tengah
  // (headline, paragraf, tombol) sengaja dikosongin. Koin besar dekat kamera,
  // koin kecil lebih jauh (z negatif) biar ada kedalaman.
  const layout = [
    ['BTC', -0.38, 0.16, -1, 0.75, 0.28],
    ['ETH', 0.38, 0.13, -1, 0.7, -0.34],
    ['SOL', -0.33, -0.27, -0.5, 0.55, 0.4],
    ['USDT', 0.33, -0.28, -1.2, 0.5, -0.45],
    ['DOGE', -0.44, -0.06, -2.5, 0.45, -0.3],
    ['BNB', 0.44, -0.08, -2.5, 0.45, 0.36],
    ['LINK', -0.24, 0.41, -3, 0.4, 0.5],
    ['ADA', 0.24, 0.42, -3, 0.4, -0.42],
    ['LTC', -0.43, 0.38, -3.5, 0.42, 0.38],
    ['XRP', 0.43, 0.38, -3.5, 0.42, -0.32],
  ];

  // Makin jauh dari kamera (z negatif), area yang kelihatan makin lebar.
  // Posisi dikali faktor ini biar koin jauh tetap jatuh di titik layar yang
  // dimaksud (gak ngumpul ke tengah). Kamera ada di z = 9.
  const depth = (z) => (CAMERA_Z - z) / CAMERA_Z;

  // Headline lebarnya ~800px tetap, jadi di layar sempit dia makan porsi
  // canvas lebih besar. Koin yang sejajar headline (|y| < 0.3) digeser keluar
  // minimal sampai tepi headline + jarak, biar gak nabrak teks.
  const minSide = 400 / canvasPx + 0.06;
  const sideX = (x, y) => (Math.abs(y) < 0.3 ? Math.sign(x) * Math.max(Math.abs(x), minSide) : x);

  return (
    <ParallaxRig enabled={animated}>
      {layout.map(([code, x, y, z, scale, spin], i) => (
        <Float
          key={code}
          speed={1.4 + (i % 4) * 0.15}
          rotationIntensity={0.45 + (i % 3) * 0.05}
          floatIntensity={1.1 + (i % 3) * 0.15}
        >
          <Coin
            coin={COINS[code]}
            position={[vw * sideX(x, y) * depth(z), vh * y * depth(z), z]}
            scale={k * scale}
            spinSpeed={spin}
          />
        </Float>
      ))}

      {/* Partikel halus — kesan "data" bertebaran */}
      <Sparkles
        count={90}
        scale={[vw * 0.9, vh * 0.95, 6]}
        size={2.4}
        speed={animated ? 0.32 : 0}
        opacity={0.3}
        color="#c6f36b"
      />
    </ParallaxRig>
  );
}

/* ── Scene utama ─────────────────────────────────────────────────── */
export default function HeroScene({ animated = true }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, CAMERA_Z], fov: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      frameloop={animated ? 'always' : 'demand'}
      style={{ pointerEvents: 'none' }}
    >
      {/* Cahaya dasar */}
      <ambientLight intensity={0.8} />
      <hemisphereLight intensity={0.5} color="#ffffff" groundColor="#1a1c20" />
      <directionalLight position={[6, 8, 5]} intensity={1.2} />

      {/* Environment prosedural → refleksi metalik (tanpa file HDRI).
          Panel paling depan penting: muka koin menghadap kamera, jadi
          yang dia pantulkan adalah cahaya dari arah kamera. */}
      <Environment resolution={64}>
        <Lightformer intensity={1.6} position={[0, 0, 8]} scale={[16, 10, 1]} />
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer intensity={2.2} position={[0, 5, -9]} scale={[10, 10, 1]} />
          <Lightformer
            intensity={1.4}
            position={[-6, 1, -1]}
            rotation-y={Math.PI / 2}
            scale={[12, 3, 1]}
          />
          <Lightformer
            intensity={1.4}
            position={[6, 1, 0]}
            rotation-y={-Math.PI / 2}
            scale={[12, 3, 1]}
          />
          <Lightformer
            intensity={0.8}
            color="#c6f36b"
            position={[0, -3, 4]}
            scale={[10, 2, 1]}
          />
        </group>
      </Environment>

      <SceneContent animated={animated} />
    </Canvas>
  );
}
