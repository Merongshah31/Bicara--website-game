/**
 * Takrif pin lokasi & koordinat 3D Peta Pulau BICARA.
 * Selaras PRD.md §3.3 & AGENT.md §2.2.
 */

export type PinJenis = 'bandar' | 'tema' | 'istana';

export interface PetaPin {
  id: string;
  jenis: PinJenis;
  label: string;
  sublabel: string;
  emoji: string;
  warna: string;
  xPercent: number;
  yPercent: number;
  /** Koordinat 3D [x, y, z] pada pentas pulau Three.js */
  pos3D: [number, number, number];
  /** Untuk pin tema — id tema berkaitan (cth: 'tema-1') */
  temaId?: string;
}

export const PIN_BANDAR: PetaPin = {
  id: 'bandar',
  jenis: 'bandar',
  label: 'Permainan BICARA',
  sublabel: 'Bandar Permainan · Mula Cabaran',
  emoji: '▶',
  warna: '#2E8B3C',
  xPercent: 18,
  yPercent: 72,
  pos3D: [-4.6, 0.45, 2.3],
};

export const PIN_ISTANA: PetaPin = {
  id: 'istana',
  jenis: 'istana',
  label: 'Istana Juara',
  sublabel: 'Kumpul Bintang · Sijil Digital',
  emoji: '👑',
  warna: '#8B3DFF',
  xPercent: 52,
  yPercent: 62,
  pos3D: [0.5, 0.65, 0.9],
};

/** Pin tema T1–T6 dibina daripada data tema (koordinat 3D + warna rasmi). */
export const PIN_TEMA_WARNA: Record<string, string> = {
  T1: '#23B26D',
  T2: '#E63946',
  T3: '#F6B91A',
  T4: '#1D84E5',
  T5: '#F5931E',
  T6: '#7B4BB7',
};

export const PIN_TEMA_POS3D: Record<string, [number, number, number]> = {
  T1: [-4.3, 0.5, -1.7], // Hutan Rimba (Barat Laut)
  T2: [-0.6, 0.85, -3.5], // Pergunungan (Utara)
  T3: [3.9, 0.5, -2.5], // Perkampungan (Timur Laut)
  T4: [5.0, 0.45, 0.3], // Tasik Biru (Timur)
  T5: [-1.8, 0.45, 3.7], // Pelabuhan Dagang (Selatan Barat)
  T6: [3.9, 0.45, 3.0], // Gurun / Menara Ilmu (Tenggara)
};
