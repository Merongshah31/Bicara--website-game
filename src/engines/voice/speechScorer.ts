/**
 * speechScorer.ts — Algoritma pemarkahan rubrik B-I-C-A-R-A (100 markah -> 1-3 bintang).
 *
 * Pemberat mengikut PRD.md §4.1.3:
 *   - Kelengkapan Struktur Formula BICARA ... 40
 *   - Penggunaan Penanda Wacana / Frasa Bantu 20
 *   - Ketepatan Isi & Kata Kunci Tema ........ 25
 *   - Kelancaran & Tempo Pertuturan .......... 15
 * (DEVELOPMENT.md §3.2.4 memberi pecahan alternatif; PRD dijadikan rujukan
 *  produk yang dipaparkan kepada pelajar, jadi pemberat PRD digunakan.)
 */
import { URUTAN_LANGKAH } from '@/data/bicaraData';
import type {
  ArasKesukaran,
  BicaraScoreResult,
  BicaraStepKey,
  Bintang,
  StepAttempt,
} from '@/types/bicara';

export interface ScoreInput {
  kataKunci: string[];
  percubaan: StepAttempt[];
  aras: ArasKesukaran;
  /** Mod kendiri (pelayar tanpa STT) — guna langkah yang diakui selesai. */
  modKendiri?: boolean;
  langkahDilaporkan?: BicaraStepKey[];
}

const DURASI_MIN_LANGKAH = 2.5; // saat
const WPM_MIN = 90;
const WPM_MAKS = 140;

/** Penanda wacana pencetus mengikut langkah (PRD §2 & DEVELOPMENT §3.2.4). */
export const PENANDA_WACANA: Record<BicaraStepKey, string[]> = {
  B1: [
    'pada pendapat saya',
    'pada pandangan saya',
    'pada hemat saya',
    'bagi saya',
    'saya bersetuju',
    'terima kasih calon',
  ],
  I: [
    'setiap individu perlulah',
    'pihak sekolah hendaklah',
    'masyarakat perlu',
    'hendaklah',
    'perlulah',
    'perlu',
  ],
  C: ['contohnya', 'misalnya', 'sebagai contoh'],
  A1: ['hal ini demikian kerana', 'hal ini penting kerana', 'keadaan ini berlaku kerana', 'kerana'],
  R: ['jelaslah', 'tegasnya', 'tuntasnya', 'kesimpulannya', 'konklusinya', 'jadi'],
  A2: ['calon', 'selain', 'apakah', 'bagaimana', 'sejauh manakah', 'sebagai penutup'],
};

/** Normalisasi teks Bahasa Melayu untuk padanan. */
export function normalizeText(teks: string): string {
  return teks
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function mengandungiFrasa(teks: string, frasa: string): boolean {
  return teks.includes(normalizeText(frasa));
}

function kiraKata(teks: string): number {
  const bersih = normalizeText(teks);
  if (!bersih) return 0;
  return bersih.split(' ').filter(Boolean).length;
}

/** Skor kelancaran (0..15) berdasarkan WPM dan jumlah tempoh pertuturan. */
function skorKelancaran(percubaan: StepAttempt[]): { markah: number; wpm: number } {
  const jumlahKata = percubaan.reduce((sum, p) => sum + kiraKata(p.transkrip), 0);
  const jumlahSaat = percubaan.reduce((sum, p) => sum + Math.max(0, p.tempohSaat), 0);
  if (jumlahKata === 0 || jumlahSaat < 1) return { markah: 0, wpm: 0 };

  const wpm = jumlahKata / (jumlahSaat / 60);
  let markah: number;
  if (wpm >= WPM_MIN && wpm <= WPM_MAKS) {
    markah = 15;
  } else if (wpm < WPM_MIN) {
    markah = Math.max(0, 15 * (wpm / WPM_MIN));
  } else {
    markah = Math.max(0, 15 * (WPM_MAKS / wpm));
  }
  if (jumlahSaat < 10) markah *= 0.6;
  return { markah: Math.round(markah * 10) / 10, wpm: Math.round(wpm) };
}

function bintangDaripadaMarkah(markah: number): Bintang {
  if (markah >= 80) return 3;
  if (markah >= 55) return 2;
  if (markah >= 30) return 1;
  return 0;
}

function gelaranDaripadaBintang(bintang: Bintang): string {
  switch (bintang) {
    case 3:
      return 'Cemerlang — Petah & Tersusun!';
    case 2:
      return 'Kepujian — Idea Baik, Tingkatkan Kelancaran!';
    case 1:
      return 'Memuaskan — Cuba Lengkapkan Semua Langkah BICARA!';
    default:
      return 'Teruskan Usaha — Cuba Rekod Semula!';
  }
}

/** Jalankan pemarkahan penuh bagi satu sesi latihan bertutur. */
export function scoreSession(input: ScoreInput): BicaraScoreResult {
  const { kataKunci, percubaan, modKendiri, langkahDilaporkan } = input;

  const petaPercubaan = new Map<BicaraStepKey, StepAttempt>();
  percubaan.forEach((p) => petaPercubaan.set(p.kod, p));

  const transkrip = percubaan.map((p) => p.transkrip).join(' ').trim();
  const transkripNormal = normalizeText(transkrip);

  /* ---------- 1) Struktur (40) ---------- */
  const langkahSelesai: BicaraStepKey[] = [];
  for (const kod of URUTAN_LANGKAH) {
    if (modKendiri) {
      if (langkahDilaporkan?.includes(kod)) langkahSelesai.push(kod);
      continue;
    }
    const p = petaPercubaan.get(kod);
    if (p && p.tempohSaat >= DURASI_MIN_LANGKAH && kiraKata(p.transkrip) >= 3) {
      langkahSelesai.push(kod);
    }
  }
  const struktur = Math.round((langkahSelesai.length / URUTAN_LANGKAH.length) * 40 * 10) / 10;

  /* ---------- 2) Penanda Wacana (20) ---------- */
  let wacanaDijumpai = 0;
  let wacanaDiperiksa = 0;
  for (const kod of URUTAN_LANGKAH) {
    const p = petaPercubaan.get(kod);
    if (!p || !p.transkrip.trim()) continue;
    wacanaDiperiksa += 1;
    const teks = normalizeText(p.transkrip);
    if (PENANDA_WACANA[kod].some((frasa) => mengandungiFrasa(teks, frasa))) {
      wacanaDijumpai += 1;
    }
  }
  const wacana = modKendiri
    ? 20
    : wacanaDiperiksa === 0
      ? 0
      : Math.round((wacanaDijumpai / wacanaDiperiksa) * 20 * 10) / 10;

  /* ---------- 3) Isi & Kata Kunci (25) ---------- */
  const kataKunciDijumpai = kataKunci.filter((k) => mengandungiFrasa(transkripNormal, k));
  let isi: number;
  if (modKendiri) {
    isi = 20; // kendiri: ganjaran asas (tidak dapat disemak automatik)
  } else {
    isi =
      kataKunci.length === 0
        ? 0
        : Math.round((kataKunciDijumpai.length / kataKunci.length) * 25 * 10) / 10;
  }

  /* ---------- 4) Kelancaran (15) ---------- */
  const { markah: kelancaran, wpm } = modKendiri
    ? { markah: 12, wpm: 0 }
    : skorKelancaran(percubaan);

  const markahAkhir = Math.max(
    0,
    Math.min(100, Math.round(struktur + wacana + isi + kelancaran)),
  );
  const bintang = bintangDaripadaMarkah(markahAkhir);

  /* ---------- Maklum Balas ---------- */
  const maklumBalas: string[] = [];
  if (langkahSelesai.length < URUTAN_LANGKAH.length) {
    const belum = URUTAN_LANGKAH.filter((k) => !langkahSelesai.includes(k));
    maklumBalas.push(`Langkah BICARA belum lengkap — cuba sempurnakan: ${belum.join(', ')}.`);
  } else {
    maklumBalas.push('Syabas! Keenam-enam langkah BICARA (B-I-C-A-R-A) telah disentuh.');
  }
  if (wacana < 15 && !modKendiri) {
    maklumBalas.push(
      'Perbanyak penggunaan penanda wacana seperti "Pada pendapat saya" dan "Sebagai contoh".',
    );
  }
  if (kataKunciDijumpai.length < kataKunci.length && !modKendiri) {
    maklumBalas.push('Selitkan lebih banyak kata kunci tema untuk mengukuhkan isi hujah anda.');
  }
  if (wpm > WPM_MAKS) {
    maklumBalas.push('Perlahankan sedikit tempo pertuturan supaya sebutan lebih jelas.');
  }
  if (wpm > 0 && wpm < WPM_MIN) {
    maklumBalas.push('Tingkatkan kelancaran — elak jeda panjang semasa bertutur.');
  }

  return {
    markahAkhir,
    bintang,
    gelaran: gelaranDaripadaBintang(bintang),
    pecahan: { struktur, wacana, isi, kelancaran },
    transkrip,
    wpm,
    kataKunciDijumpai,
    langkahSelesai,
    maklumBalas,
  };
}
