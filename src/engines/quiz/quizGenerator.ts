/**
 * quizGenerator.ts — Penjana Kuiz Interaktif dinamik daripada skrip BICARA.
 * Menghasilkan 10 soalan (3 pusingan) daripada satu `SoalanPermainan`
 * (DEVELOPMENT.md §5.2).
 *
 * Pusingan 1 — Camkan Langkah BICARA (4 soalan)
 * Pusingan 2 — Lengkapkan Penanda Wacana (3 soalan)
 * Pusingan 3 — Susun Kad Hujah BICARA (3 set isi)
 */
import { URUTAN_LANGKAH, formulaByKod } from '@/data/bicaraData';
import { normalizeText } from '@/engines/voice/speechScorer';
import type { BicaraStepKey, KuizSoalan, SoalanPermainan } from '@/types/bicara';

interface StepEntry {
  kod: BicaraStepKey;
  ayat: string;
  isiId: string;
}

/** PRNG deterministik (mulberry32) supaya kuiz stabil untuk soalan yang sama. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(teks: string): number {
  let h = 2166136261;
  for (let i = 0; i < teks.length; i += 1) {
    h ^= teks.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function acak<T>(arr: T[], rng: () => number): T[] {
  const salinan = [...arr];
  for (let i = salinan.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [salinan[i], salinan[j]] = [salinan[j], salinan[i]];
  }
  return salinan;
}

/** Cari frasa penanda wacana yang hadir dalam ayat (mengikut langkah). */
function cariFrasa(ayat: string, kod: BicaraStepKey): string | null {
  const teks = normalizeText(ayat);
  const frasa = formulaByKod[kod]?.frasaBantu ?? [];
  // Utamakan frasa terpanjang supaya padanan lebih tepat.
  const disusun = [...frasa].sort((a, b) => b.length - a.length);
  for (const f of disusun) {
    const nf = normalizeText(f).replace(/\.\.\./g, '').trim();
    if (nf && teks.includes(nf)) return f;
  }
  return null;
}

function kumpulLangkah(soalan: SoalanPermainan): StepEntry[] {
  const senarai: StepEntry[] = [];
  soalan.senaraiIsi.forEach((isi) => {
    URUTAN_LANGKAH.forEach((kod) => {
      const ayat = isi.langkah[kod];
      if (ayat && ayat.trim()) senarai.push({ kod, ayat, isiId: isi.id });
    });
  });
  return senarai;
}

export function janaKuiz(soalan: SoalanPermainan): KuizSoalan[] {
  const rng = mulberry32(hashString(soalan.id));
  const langkah = kumpulLangkah(soalan);
  const hasil: KuizSoalan[] = [];
  if (langkah.length === 0) return hasil;

  const labelPilihan = URUTAN_LANGKAH.map((kod) => {
    const step = formulaByKod[kod];
    return `${step.huruf} — ${step.nama}`;
  });

  /* ---------- Pusingan 1: Camkan Langkah (4) ---------- */
  const untukPusingan1 = acak(langkah, rng).slice(0, 4);
  untukPusingan1.forEach((entry, idx) => {
    const step = formulaByKod[entry.kod];
    const jawapan = `${step.huruf} — ${step.nama}`;
    hasil.push({
      id: `${soalan.id}-q${idx + 1}`,
      pusingan: 1,
      jenis: 'langkah',
      arahan: 'Pusingan 1 — Camkan Langkah BICARA',
      soalan: `“${entry.ayat}”`,
      pilihan: labelPilihan,
      jawapan,
      penjelasan: `Ayat ini menepati langkah ${jawapan} dalam formula BICARA.`,
    });
  });

  /* ---------- Pusingan 2: Lengkapkan Penanda Wacana (3) ---------- */
  const calonPusingan2 = acak(langkah, rng).filter((e) => cariFrasa(e.ayat, e.kod));
  const untukPusingan2 = calonPusingan2.slice(0, 3);
  untukPusingan2.forEach((entry, idx) => {
    const frasaBetul = cariFrasa(entry.ayat, entry.kod) as string;
    const nf = normalizeText(frasaBetul).replace(/\.\.\./g, '').trim();
    const kosong = entry.ayat.replace(
      new RegExp(nf.split(' ').join('[^a-zA-Z0-9]+'), 'i'),
      '______',
    );
    const frasaLain = URUTAN_LANGKAH.filter((k) => k !== entry.kod)
      .map((k) => formulaByKod[k].frasaBantu[0])
      .filter(Boolean);
    const pilihan = acak([frasaBetul, ...acak(frasaLain, rng).slice(0, 3)], rng);
    hasil.push({
      id: `${soalan.id}-q${idx + 5}`,
      pusingan: 2,
      jenis: 'wacana',
      arahan: 'Pusingan 2 — Lengkapkan Penanda Wacana',
      soalan: kosong,
      pilihan,
      jawapan: frasaBetul,
      penjelasan: `“${frasaBetul}” ialah penanda wacana yang sesuai untuk langkah ${formulaByKod[entry.kod].huruf}.`,
    });
  });

  /* ---------- Pusingan 3: Susun Kad Hujah (3 set isi) ---------- */
  const isiTersedia = acak(soalan.senaraiIsi, rng);
  for (let i = 0; i < 3; i += 1) {
    const isi = isiTersedia[i % isiTersedia.length];
    const susunan = URUTAN_LANGKAH.map((kod) => isi.langkah[kod]).filter(Boolean);
    if (susunan.length < 3) continue;
    hasil.push({
      id: `${soalan.id}-q${i + 8}`,
      pusingan: 3,
      jenis: 'susun',
      arahan: 'Pusingan 3 — Susun Kad Hujah BICARA',
      soalan: `Susun semula kad ayat bagi isi “${isi.tajukIsi}” mengikut urutan B → I → C → A → R → A yang betul.`,
      pilihan: [],
      jawapan: '',
      susunan,
      kad: acak(susunan, rng),
      penjelasan: 'Urutan BICARA bermula dengan Beri Pendapat dan berakhir dengan Ayat Penghubung.',
    });
  }

  return hasil;
}
