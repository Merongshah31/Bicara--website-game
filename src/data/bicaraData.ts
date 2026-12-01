/**
 * Pemuat data bank soalan rasmi BICARA.
 * Sumber tunggal: data/soalan_bicara.json (selaras AGENT.md §5.2).
 */
import rawData from '../../data/soalan_bicara.json';
import type {
  BicaraData,
  BicaraStepKey,
  FormulaStep,
  SoalanPermainan,
  TemaPulau,
} from '@/types/bicara';

export const bicaraData = rawData as unknown as BicaraData;

export const senaraiTema: TemaPulau[] = bicaraData.senaraiTema;
export const metaBicara = bicaraData.meta;
export const formulaSteps: FormulaStep[] = bicaraData.meta.formula;

export const URUTAN_LANGKAH: BicaraStepKey[] = ['B1', 'I', 'C', 'A1', 'R', 'A2'];

/** Peta kod langkah -> metadata formula */
export const formulaByKod: Record<BicaraStepKey, FormulaStep> = formulaSteps.reduce(
  (acc, step) => {
    acc[step.kod] = step;
    return acc;
  },
  {} as Record<BicaraStepKey, FormulaStep>,
);

export function dapatkanTema(temaId: string | undefined): TemaPulau | undefined {
  if (!temaId) return undefined;
  return senaraiTema.find((t) => t.id === temaId);
}

export function dapatkanSoalan(
  temaId: string | undefined,
  soalanId: string | undefined,
): SoalanPermainan | undefined {
  const tema = dapatkanTema(temaId);
  if (!tema || !soalanId) return undefined;
  return tema.soalan.find((s) => s.id === soalanId);
}

/** Warna identiti langkah daripada data formula */
export function warnaKod(kod: BicaraStepKey): string {
  return formulaByKod[kod]?.warna ?? '#3A2412';
}

/** Nama paparan langkah, cth: "B — Beri Pendapat" */
export function labelKod(kod: BicaraStepKey): string {
  const step = formulaByKod[kod];
  return step ? `${step.huruf} — ${step.nama}` : kod;
}

/** Jumlah bintang maksimum bagi keseluruhan permainan (6 tema × 3 soalan × 3 bintang) */
export const BINTANG_MAKSIMUM = senaraiTema.reduce(
  (total, tema) => total + tema.soalan.length * 3,
  0,
);

/** Jumlah semua soalan permainan */
export const JUMLAH_SOALAN = senaraiTema.reduce((total, tema) => total + tema.soalan.length, 0);
