/**
 * IslandMapScene3D.tsx — Peta Pulau BICARA Interaktif 3D Sebenar (Three.js + R3F).
 * Membina pulau 3D prosedur lengkap dengan ombak lautan hidup, sungai & jambatan,
 * mercu tanda 3D bagi setiap stesen (Bandar Permainan, T1–T6, Istana Juara),
 * OrbitControls (putar, zum, sorot), dan transisi kamera terbang ke stesen aktif.
 */
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { PetaPin } from '@/data/petaPins';

export interface IslandMapProps {
  pins: PetaPin[];
  aktifId?: string;
  fokusPin?: PetaPin | null;
  zoomSignal?: { dir: 'in' | 'out' | 'reset'; nonce: number };
  onPilih: (pin: PetaPin) => void;
  terkunci?: (pin: PetaPin) => boolean;
  bintangTema?: (pin: PetaPin) => { dapat: number; maks: number } | null;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 9.8, 12.6);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.2, 0.2);

/** Lautan tropika 3D berombak masa nyata (vertex wave pada 60fps tanpa React re-render). */
function Lautan3D() {
  const meshRef = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(60, 60, 48, 48);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state) => {
    const pos = geo.attributes.position;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y =
        Math.sin(x * 0.45 + t * 1.1) * 0.08 +
        Math.cos(z * 0.4 + t * 0.9) * 0.07;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={geo} position={[0, -0.32, 0]} receiveShadow>
        <meshStandardMaterial
          color="#1682C4"
          roughness={0.28}
          metalness={0.12}
          flatShading
        />
      </mesh>
      {/* Cincin air cetek biru firus di sekeliling pantai pulau */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, -0.22, 0.1]} scale={[1.25, 0.92, 1]}>
        <circleGeometry args={[6.9, 48]} />
        <meshBasicMaterial color="#42C2E8" transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

/** Rupa bumi Pulau BICARA 3D (pantai pasir, padang rumput berbukit, sungai & jambatan). */
function RupaBumiPulau() {
  const jejakLaluan = useMemo<[number, number, number][]>(
    () => [
      [-4.2, 0.43, 1.5],
      [-4.3, 0.43, 0.4],
      [-4.2, 0.43, -0.6],
      [-3.1, 0.46, -2.1],
      [-1.9, 0.55, -2.8],
      [0.8, 0.5, -3.1],
      [2.4, 0.46, -2.8],
      [4.3, 0.43, -1.2],
      [4.5, 0.43, 1.4],
      [2.5, 0.43, 2.3],
      [1.4, 0.45, 1.7],
      [-0.6, 0.44, 2.4],
      [-2.8, 0.43, 2.9],
    ],
    [],
  );

  return (
    <group>
      {/* Tapak pasir pantai pulau utama */}
      <mesh position={[0.1, -0.08, 0.1]} scale={[1.28, 0.34, 0.92]} receiveShadow castShadow>
        <cylinderGeometry args={[5.9, 6.45, 1.1, 36]} />
        <meshStandardMaterial color="#EED294" roughness={0.92} flatShading />
      </mesh>

      {/* Dataran rumput hijau utama */}
      <mesh position={[0.1, 0.14, 0.05]} scale={[1.24, 0.32, 0.88]} receiveShadow castShadow>
        <cylinderGeometry args={[5.35, 5.75, 1.1, 36]} />
        <meshStandardMaterial color="#58BD4D" roughness={0.88} flatShading />
      </mesh>

      {/* Bukit-bukit beralun untuk kedalaman 3D */}
      <mesh position={[-3.9, 0.28, -1.4]} scale={[1.3, 0.45, 1.1]} receiveShadow>
        <dodecahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial color="#44A83F" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[3.6, 0.24, -2.0]} scale={[1.25, 0.4, 1.0]} receiveShadow>
        <dodecahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#4BB144" roughness={0.9} flatShading />
      </mesh>
      {/* Zon pasir keemasan di tenggara (T6) */}
      <mesh position={[3.8, 0.33, 2.75]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 0.85, 1]}>
        <circleGeometry args={[1.65, 24]} />
        <meshStandardMaterial color="#F2D07D" roughness={0.95} />
      </mesh>

      {/* Pulau kecil di selatan barat */}
      <group position={[-4.9, -0.08, 4.7]}>
        <mesh scale={[1.2, 0.35, 0.9]}>
          <cylinderGeometry args={[0.9, 1.1, 0.8, 16]} />
          <meshStandardMaterial color="#EED294" flatShading />
        </mesh>
        <mesh position={[0, 0.15, 0]} scale={[1.0, 0.3, 0.8]}>
          <cylinderGeometry args={[0.68, 0.8, 0.6, 16]} />
          <meshStandardMaterial color="#58BD4D" flatShading />
        </mesh>
      </group>

      {/* Sungai biru berliku dari pergunungan ke teluk selatan */}
      {[
        [-0.3, 0.34, -2.2, 0.25, 1.6],
        [0.4, 0.34, -1.0, -0.35, 1.6],
        [-0.1, 0.34, 0.2, 0.3, 1.5],
        [-0.9, 0.34, 1.4, 0.4, 1.6],
        [-1.5, 0.34, 2.5, 0.2, 1.5],
      ].map(([x, y, z, rot, len], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[-Math.PI / 2, 0, rot]}>
          <planeGeometry args={[0.52, len]} />
          <meshStandardMaterial color="#2BA8EB" roughness={0.2} metalness={0.15} />
        </mesh>
      ))}

      {/* Jambatan kayu merentasi sungai di tengah pulau */}
      <group position={[0.05, 0.44, -0.15]} rotation={[0, 0.25, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.95, 0.12, 0.55]} />
          <meshStandardMaterial color="#9B6232" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.14, 0.24]}>
          <boxGeometry args={[0.95, 0.08, 0.06]} />
          <meshStandardMaterial color="#784820" />
        </mesh>
        <mesh position={[0, 0.14, -0.24]}>
          <boxGeometry args={[0.95, 0.08, 0.06]} />
          <meshStandardMaterial color="#784820" />
        </mesh>
      </group>

      {/* Batu laluan pengembaraan keemasan menghubungkan semua stesen */}
      {jejakLaluan.map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.17, 12]} />
          <meshStandardMaterial color="#F7D78C" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** Pokok 3D bergaya rendah-poligon (reusable). */
function Pokok3D({ position, skala = 1 }: { position: [number, number, number]; skala?: number }) {
  return (
    <group position={position} scale={skala}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.44, 6]} />
        <meshStandardMaterial color="#7C4D25" />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <coneGeometry args={[0.36, 0.72, 7]} />
        <meshStandardMaterial color="#267D35" flatShading />
      </mesh>
      <mesh position={[0, 0.96, 0]} castShadow>
        <coneGeometry args={[0.25, 0.52, 7]} />
        <meshStandardMaterial color="#349E44" flatShading />
      </mesh>
    </group>
  );
}

/** Kapal layar kecil berayun lembut di teluk Bandar Permainan. */
function KapalLayar() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = -0.14 + Math.sin(t * 2.1) * 0.06;
    ref.current.rotation.z = Math.sin(t * 1.6) * 0.07;
  });

  return (
    <group ref={ref} position={[-6.2, -0.14, 3.6]} rotation={[0, 0.55, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.85, 0.24, 0.36]} />
        <meshStandardMaterial color="#8B4A1E" />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.8, 6]} />
        <meshStandardMaterial color="#5C3112" />
      </mesh>
      <mesh position={[0.14, 0.48, 0]} rotation={[0, 0, -0.12]}>
        <boxGeometry args={[0.36, 0.52, 0.03]} />
        <meshStandardMaterial color="#FFFDF7" />
      </mesh>
    </group>
  );
}

/** Kipas turbin angin berputar pada stesen T4 (Alam Sekitar & Kelestarian). */
function TurbinAngin({ position }: { position: [number, number, number] }) {
  const bilahRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (bilahRef.current) bilahRef.current.rotation.z -= delta * 2.2;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.07, 1.1, 8]} />
        <meshStandardMaterial color="#F1F5F9" />
      </mesh>
      <group ref={bilahRef} position={[0, 1.08, 0.06]}>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((rot, idx) => (
          <mesh key={idx} rotation={[0, 0, rot]} position={[0, 0, 0]}>
            <boxGeometry args={[0.06, 0.58, 0.02]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Semua 8 Mercu Tanda 3D Pulau BICARA (Bandar, T1–T6, Istana Juara). */
function MercuTanda3D() {
  return (
    <group>
      {/* 1. BANDAR PERMAINAN (Town, Barat Daya) */}
      <group position={[-4.6, 0.32, 2.3]}>
        {[
          [-0.45, 0, -0.2, '#D94B38', 0.55],
          [0.35, 0, 0.15, '#1D84E5', 0.65],
          [-0.05, 0, 0.45, '#E68A1E', 0.48],
        ].map(([x, y, z, bumbung, tinggi], idx) => (
          <group key={idx} position={[x as number, y as number, z as number]}>
            <mesh position={[0, (tinggi as number) / 2, 0]} castShadow>
              <boxGeometry args={[0.52, tinggi as number, 0.48]} />
              <meshStandardMaterial color="#FDF4DC" />
            </mesh>
            <mesh position={[0, (tinggi as number) + 0.22, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.45, 0.44, 4]} />
              <meshStandardMaterial color={bumbung as string} flatShading />
            </mesh>
          </group>
        ))}
        {/* Jeti kayu */}
        <mesh position={[-0.75, -0.18, 0.95]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.9, 0.08, 0.3]} />
          <meshStandardMaterial color="#8B5A2B" />
        </mesh>
      </group>

      {/* 2. T1 — HUTAN RIMBA (Kesihatan & Kebersihan) */}
      <group position={[-4.3, 0.34, -1.7]}>
        <Pokok3D position={[-0.55, 0, -0.25]} skala={1.1} />
        <Pokok3D position={[0.45, 0, -0.35]} skala={0.95} />
        <Pokok3D position={[0.15, 0, 0.42]} skala={0.85} />
        <Pokok3D position={[-0.75, 0, 0.45]} skala={0.8} />
        <mesh position={[0.6, 0.05, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48, 18]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.2} />
        </mesh>
      </group>

      {/* 3. T2 — PERGUNUNGAN (Jati Diri, Perpaduan & Kewarganegaraan) */}
      <group position={[-0.6, 0.32, -3.5]}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <coneGeometry args={[1.35, 1.9, 7]} />
          <meshStandardMaterial color="#64748B" flatShading />
        </mesh>
        <mesh position={[0, 1.56, 0]}>
          <coneGeometry args={[0.48, 0.68, 7]} />
          <meshStandardMaterial color="#F8FAFC" flatShading />
        </mesh>
        <mesh position={[-1.05, 0.65, 0.3]} castShadow>
          <coneGeometry args={[0.95, 1.3, 6]} />
          <meshStandardMaterial color="#475569" flatShading />
        </mesh>
        <mesh position={[1.0, 0.6, 0.25]} castShadow>
          <coneGeometry args={[0.88, 1.2, 6]} />
          <meshStandardMaterial color="#64748B" flatShading />
        </mesh>
      </group>

      {/* 4. T3 — PERKAMPUNGAN (Budaya, Warisan & Pelancongan) */}
      <group position={[3.9, 0.34, -2.5]}>
        {[
          [-0.45, 0, 0.15],
          [0.4, 0, -0.2],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <boxGeometry args={[0.62, 0.48, 0.46]} />
              <meshStandardMaterial color="#C88D55" />
            </mesh>
            <mesh position={[0, 0.72, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.56, 0.45, 4]} />
              <meshStandardMaterial color="#B83B28" flatShading />
            </mesh>
          </group>
        ))}
        <Pokok3D position={[0.95, 0, 0.3]} skala={0.85} />
      </group>

      {/* 5. T4 — TASIK BIRU (Alam Sekitar & Kelestarian) */}
      <group position={[5.0, 0.34, 0.3]}>
        <mesh position={[-0.25, 0.04, 0.15]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 0.85, 1]}>
          <circleGeometry args={[0.92, 24]} />
          <meshStandardMaterial color="#22B8CF" roughness={0.18} metalness={0.15} />
        </mesh>
        <TurbinAngin position={[0.68, 0, -0.45]} />
        <Pokok3D position={[-1.1, 0, -0.35]} skala={0.85} />
      </group>

      {/* 6. T5 — PELABUHAN DAGANG (Ekonomi & Keusahawanan) */}
      <group position={[-1.8, 0.33, 3.7]}>
        {[-0.42, 0.42].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 0.24, 0]} castShadow>
              <boxGeometry args={[0.58, 0.44, 0.42]} />
              <meshStandardMaterial color="#FFF7E0" />
            </mesh>
            <mesh position={[0, 0.52, 0]}>
              <boxGeometry args={[0.68, 0.12, 0.52]} />
              <meshStandardMaterial color={idx === 0 ? '#F5931E' : '#D94B38'} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 7. T6 — MENARA ILMU & OASIS (Pendidikan & Kerjaya) */}
      <group position={[3.9, 0.34, 3.0]}>
        <mesh position={[0, 0.58, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.42, 1.16, 8]} />
          <meshStandardMaterial color="#E2E8F0" flatShading />
        </mesh>
        <mesh position={[0, 1.38, 0]} castShadow>
          <coneGeometry args={[0.45, 0.56, 8]} />
          <meshStandardMaterial color="#7B4BB7" flatShading />
        </mesh>
        <Pokok3D position={[-0.8, 0, 0.25]} skala={0.75} />
      </group>

      {/* 8. ISTANA JUARA (Castle, Tengah Pulau) */}
      <group position={[0.5, 0.34, 0.9]}>
        {/* Tembok utama istana */}
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[1.35, 0.96, 1.15]} />
          <meshStandardMaterial color="#E6DFD3" />
        </mesh>
        {/* 4 menara penjuru dengan puncak merah */}
        {[
          [-0.65, -0.52],
          [0.65, -0.52],
          [-0.65, 0.52],
          [0.65, 0.52],
        ].map(([tx, tz], idx) => (
          <group key={idx} position={[tx, 0, tz]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.24, 1.3, 8]} />
              <meshStandardMaterial color="#DDD4C6" />
            </mesh>
            <mesh position={[0, 1.52, 0]} castShadow>
              <coneGeometry args={[0.3, 0.52, 8]} />
              <meshStandardMaterial color="#D94B38" flatShading />
            </mesh>
          </group>
        ))}
        {/* Menara tengah tertinggi + panji emas */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.32, 1.84, 8]} />
          <meshStandardMaterial color="#EFE8DC" />
        </mesh>
        <mesh position={[0, 2.08, 0]} castShadow>
          <coneGeometry args={[0.38, 0.62, 8]} />
          <meshStandardMaterial color="#8B3DFF" flatShading />
        </mesh>
        {/* Pintu gerbang istana */}
        <mesh position={[0, 0.28, 0.59]}>
          <boxGeometry args={[0.36, 0.52, 0.05]} />
          <meshStandardMaterial color="#5C3A1E" />
        </mesh>
      </group>

      {/* Pokok hiasan tambahan merata di pulau */}
      <Pokok3D position={[-2.4, 0.34, -0.4]} skala={0.8} />
      <Pokok3D position={[2.2, 0.34, -0.7]} skala={0.85} />
      <Pokok3D position={[2.0, 0.34, 1.9]} skala={0.75} />
      <Pokok3D position={[-2.2, 0.34, 1.6]} skala={0.72} />

      <KapalLayar />
    </group>
  );
}

/** Awan 3D gebu berarak perlahan di langit. */
function AwanLangit() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const awan = useMemo(
    () => [
      { x: -7.5, y: 4.3, z: -4.2, skala: 0.9, laju: 0.26 },
      { x: 2.5, y: 4.8, z: -5.4, skala: 1.05, laju: 0.19 },
      { x: 8.0, y: 4.1, z: 2.8, skala: 0.8, laju: 0.22 },
      { x: -4.0, y: 4.6, z: 5.5, skala: 0.75, laju: 0.24 },
    ],
    [],
  );

  useFrame((_, delta) => {
    refs.current.forEach((g, i) => {
      if (!g) return;
      g.position.x += delta * awan[i].laju;
      if (g.position.x > 13) g.position.x = -13;
    });
  });

  return (
    <group>
      {awan.map((a, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[a.x, a.y, a.z]}
          scale={a.skala}
        >
          <mesh>
            <sphereGeometry args={[0.55, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.88} roughness={1} />
          </mesh>
          <mesh position={[0.48, -0.05, 0.1]}>
            <sphereGeometry args={[0.4, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.82} roughness={1} />
          </mesh>
          <mesh position={[-0.48, -0.06, -0.08]}>
            <sphereGeometry args={[0.38, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.82} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Pin penanda 3D interaktif dengan kristal terapung, cincin lantai & label boleh klik. */
function StesenPin3D({
  pin,
  aktif,
  terkunci,
  bintangInfo,
  onPilih,
}: {
  pin: PetaPin;
  aktif: boolean;
  terkunci: boolean;
  bintangInfo: { dapat: number; maks: number } | null;
  onPilih: (pin: PetaPin) => void;
}) {
  const [hover, setHover] = useState(false);
  const kristalRef = useRef<THREE.Mesh>(null);
  const cincinRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    document.body.style.cursor = hover ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hover]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (kristalRef.current) {
      kristalRef.current.rotation.y = t * 1.4;
      kristalRef.current.position.y = (hover || aktif ? 1.55 : 1.32) + Math.sin(t * 2.8) * 0.1;
    }
    if (cincinRef.current) {
      const s = (hover || aktif ? 1.25 : 1.0) + Math.sin(t * 3.0) * 0.08;
      cincinRef.current.scale.set(s, s, 1);
    }
  });

  const [x, y, z] = pin.pos3D;

  return (
    <group position={[x, y, z]}>
      {/* Cincin cahaya interaktif pada permukaan tanah */}
      <mesh
        ref={cincinRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.04, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onPilih(pin);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
      >
        <ringGeometry args={[0.58, 0.84, 32]} />
        <meshBasicMaterial
          color={hover || aktif ? '#FFD426' : pin.warna}
          transparent
          opacity={hover || aktif ? 0.95 : 0.72}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Kristal penanda 3D terapung di atas mercu tanda */}
      <mesh
        ref={kristalRef}
        position={[0, 1.35, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onPilih(pin);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        castShadow
      >
        <octahedronGeometry args={[hover || aktif ? 0.32 : 0.24, 0]} />
        <meshStandardMaterial
          color={pin.warna}
          emissive={hover || aktif ? '#FFD426' : pin.warna}
          emissiveIntensity={hover || aktif ? 0.75 : 0.35}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

      {/* Label UI interaktif terapung tepat di atas stesen */}
      <Html position={[0, 2.05, 0]} center distanceFactor={13} zIndexRange={[30, 0]}>
        <button
          type="button"
          onClick={() => onPilih(pin)}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className="group flex flex-col items-center gap-1 outline-none"
          aria-label={pin.label}
        >
          <span
            className="relative flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3 py-1 text-xs font-extrabold text-white shadow-xl transition-transform duration-150 group-hover:scale-110"
            style={{
              backgroundColor: pin.warna,
              borderColor: hover || aktif ? '#FFD426' : '#FFFFFF',
              boxShadow: hover || aktif ? '0 0 18px rgba(255,212,38,0.85)' : '0 6px 16px rgba(4,20,52,0.45)',
            }}
          >
            <span className="text-sm">{pin.emoji}</span>
            <span>{pin.label}</span>
            {terkunci && <span className="ml-0.5 text-xs">🔒</span>}
          </span>
          {(hover || aktif || bintangInfo) && (
            <span
              className="whitespace-nowrap rounded-lg border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white/95 shadow"
              style={{ backgroundColor: 'rgba(6, 28, 72, 0.88)' }}
            >
              {bintangInfo
                ? `★ ${bintangInfo.dapat}/${bintangInfo.maks} · ${pin.sublabel}`
                : pin.sublabel}
            </span>
          )}
        </button>
      </Html>
    </group>
  );
}

/** Pengawal kamera pintar: menyokong OrbitControls + terbang lancar ke stesen & butang zum. */
function KawalanKamera({
  fokusPin,
  zoomSignal,
}: {
  fokusPin?: PetaPin | null;
  zoomSignal?: { dir: 'in' | 'out' | 'reset'; nonce: number };
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const targetPosRef = useRef<THREE.Vector3 | null>(null);
  const targetLookRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (!fokusPin) return;
    const [x, y, z] = fokusPin.pos3D;
    targetLookRef.current = new THREE.Vector3(x, y + 0.4, z);
    targetPosRef.current = new THREE.Vector3(x * 0.75, 6.2, z + 6.4);
  }, [fokusPin]);

  useEffect(() => {
    if (!zoomSignal || !controlsRef.current) return;
    if (zoomSignal.dir === 'reset') {
      targetPosRef.current = DEFAULT_CAM_POS.clone();
      targetLookRef.current = DEFAULT_TARGET.clone();
      return;
    }
    const dirVec = new THREE.Vector3().subVectors(camera.position, controlsRef.current.target);
    const factor = zoomSignal.dir === 'in' ? 0.78 : 1.25;
    const newLen = THREE.MathUtils.clamp(dirVec.length() * factor, 6.8, 21);
    dirVec.setLength(newLen);
    targetPosRef.current = controlsRef.current.target.clone().add(dirVec);
    targetLookRef.current = controlsRef.current.target.clone();
  }, [zoomSignal, camera]);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl || !targetPosRef.current || !targetLookRef.current) return;
    const step = Math.min(1, delta * 4.5);
    camera.position.lerp(targetPosRef.current, step);
    ctrl.target.lerp(targetLookRef.current, step);
    ctrl.update();
    if (camera.position.distanceTo(targetPosRef.current) < 0.08) {
      targetPosRef.current = null;
      targetLookRef.current = null;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom
      enableRotate
      minDistance={6.8}
      maxDistance={21}
      minPolarAngle={0.38}
      maxPolarAngle={1.24}
      target={[DEFAULT_TARGET.x, DEFAULT_TARGET.y, DEFAULT_TARGET.z]}
      onStart={() => {
        // Apabila pengguna seret sendiri, hentikan auto-fly serta-merta
        targetPosRef.current = null;
        targetLookRef.current = null;
      }}
    />
  );
}

export function IslandMapScene3D({
  pins,
  aktifId,
  fokusPin,
  zoomSignal,
  onPilih,
  terkunci,
  bintangTema,
}: IslandMapProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [DEFAULT_CAM_POS.x, DEFAULT_CAM_POS.y, DEFAULT_CAM_POS.z], fov: 44 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <color attach="background" args={['#0F5E9C']} />
      <fog attach="fog" args={['#0F5E9C', 18, 36]} />

      <hemisphereLight args={['#DDF3FF', '#124670', 0.95]} />
      <directionalLight
        position={[8, 14, 9]}
        intensity={1.55}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-7, 6, -6]} intensity={0.45} color="#FFE5A3" />

      <Suspense fallback={null}>
        <Lautan3D />
        <RupaBumiPulau />
        <MercuTanda3D />
        <AwanLangit />

        {pins.map((pin) => (
          <StesenPin3D
            key={pin.id}
            pin={pin}
            aktif={aktifId === pin.id}
            terkunci={Boolean(terkunci?.(pin))}
            bintangInfo={bintangTema ? bintangTema(pin) : null}
            onPilih={onPilih}
          />
        ))}

        <KawalanKamera fokusPin={fokusPin} zoomSignal={zoomSignal} />
      </Suspense>
    </Canvas>
  );
}
