/**
 * MicEqualizerStage3D.tsx — Pentas 3D gelombang penyama (equalizer) emas BICARA.
 * Ketinggian bar dipacu terus oleh fftBins suara pelajar dalam useFrame
 * (tanpa re-render React — AGENT.md §4.1).
 */
import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import type { AudioDataRef } from '@/engines/voice/useVoiceEngine';

const SISI_BAR = 12; // bilangan bar setiap sisi
const GOLD = '#FFD426';
const GOLD_EMISSIVE = '#FFA826';

interface StageProps {
  audioDataRef: AudioDataRef;
  auraColor?: string;
}

function EqualizerBars({ audioDataRef }: { audioDataRef: AudioDataRef }) {
  const refs = useRef<(Mesh | null)[]>([]);
  const jumlah = SISI_BAR * 2;

  const posisi = useMemo(() => {
    const senarai: number[] = [];
    for (let i = 0; i < SISI_BAR; i += 1) {
      senarai.push(-0.95 - i * 0.34); // kiri
    }
    for (let i = 0; i < SISI_BAR; i += 1) {
      senarai.push(0.95 + i * 0.34); // kanan
    }
    return senarai;
  }, []);

  useFrame(() => {
    const bins = audioDataRef.current.fftBins;
    const n = bins.length;
    for (let i = 0; i < jumlah; i += 1) {
      const mesh = refs.current[i];
      if (!mesh) continue;
      const binIndex = Math.min(n - 1, Math.floor((i / jumlah) * n));
      const v = bins[binIndex] ?? 0;
      const target = 0.18 + v * 2.4;
      mesh.scale.y += (target - mesh.scale.y) * 0.3;
      mesh.position.y = mesh.scale.y / 2;
    }
  });

  return (
    <group>
      {posisi.map((x, i) => (
        <RoundedBox
          key={i}
          ref={(el: Mesh | null) => {
            refs.current[i] = el;
          }}
          args={[0.16, 1, 0.28]}
          radius={0.05}
          smoothness={3}
          position={[x, 0.1, 0]}
        >
          <meshStandardMaterial
            color={GOLD}
            emissive={GOLD_EMISSIVE}
            emissiveIntensity={0.85}
            metalness={0.7}
            roughness={0.25}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

function AuraRing({ audioDataRef, auraColor }: { audioDataRef: AudioDataRef; auraColor: string }) {
  const groupRef = useRef<Group>(null);
  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const v = audioDataRef.current.normalized;
    group.rotation.z += delta * 0.35;
    const sasaran = 1 + v * 0.35;
    group.scale.x += (sasaran - group.scale.x) * 0.2;
    group.scale.y += (sasaran - group.scale.y) * 0.2;
  });
  return (
    <group ref={groupRef} position={[0, 0, -0.4]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.4, 0.03, 16, 96]} />
        <meshBasicMaterial color={auraColor} transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.3]}>
        <torusGeometry args={[4.1, 0.015, 12, 96]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function StarParticles() {
  const pointsRef = useRef<Group>(null);
  const posisi = useMemo(() => {
    const arr = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i += 1) {
      const radius = 4.4 + Math.random() * 2.4;
      const sudut = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(sudut) * radius;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      arr[i * 3 + 2] = Math.sin(sudut) * radius - 1;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) pointsRef.current.rotation.y += delta * 0.08;
  });

  return (
    <group ref={pointsRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[posisi, 3]} />
        </bufferGeometry>
        <pointsMaterial color={GOLD} size={0.08} sizeAttenuation transparent opacity={0.9} />
      </points>
    </group>
  );
}

export function MicEqualizerStage3D({ audioDataRef, auraColor = '#FFD84D' }: StageProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0.6, 9], fov: 45 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 5]} intensity={1.4} />
      <pointLight position={[0, 2.5, 4]} intensity={3.5} color={GOLD} />
      <EqualizerBars audioDataRef={audioDataRef} />
      <AuraRing audioDataRef={audioDataRef} auraColor={auraColor} />
      <StarParticles />
    </Canvas>
  );
}
