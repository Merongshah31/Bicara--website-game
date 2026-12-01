/**
 * useTeacherStore.ts — Stor Zustand (persist) untuk akaun Cikgu, rekod markah &
 * penghantaran Ujian Bertutur murid, serta maklum balas cikgu.
 * Menggabungkan 5 rekod contoh (demo) dengan rekod sebenar murid yang bermain di app ini.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  BicaraStepKey,
  Bintang,
  CikguProfile,
  PecahanMarkah,
  RekodUjianBertutur,
} from '@/types/bicara';

const REKOD_DEMO: RekodUjianBertutur[] = [
  {
    id: 'demo-1',
    namaMurid: 'Aisyah Humaira',
    kelas: '5 Bestari',
    emelMurid: 'aisyah@sekolah.edu.my',
    temaKod: 'T1',
    tajukSoalan: 'Langkah Pencegahan Penyakit Berjangkit',
    soalanId: 't1-s1',
    tarikh: '2026-12-01 10:15',
    markahAkhir: 88,
    bintang: 3,
    gelaran: 'Pemidato Cemerlang',
    pecahan: { struktur: 38, wacana: 18, isi: 20, kelancaran: 12 },
    markahKuiz: 90,
    transkripLangkah: {
      B1: 'Pada pendapat saya, amalan kebersihan diri merupakan langkah utama untuk mencegah penyakit berjangkit.',
      I: 'Setiap individu perlulah mencuci tangan dengan sabun dan memakai pelitup muka di tempat sesak.',
      C: 'Sebagai contoh, murid sekolah hendaklah membasuh tangan sebelum makan di kantin dan selepas menggunakan tandas.',
      A1: 'Hal ini demikian kerana kuman dan virus mudah merebak melalui sentuhan tangan yang kotor.',
      R: 'Jelaslah bahawa disiplin kebersihan diri dapat melindungi diri dan keluarga daripada jangkitan.',
      A2: 'Calon B, selain kebersihan diri, apakah peranan pihak sekolah dalam mencegah wabak ini?',
    },
  },
  {
    id: 'demo-2',
    namaMurid: 'Muhammad Irfan',
    kelas: '5 Bestari',
    emelMurid: 'irfan@sekolah.edu.my',
    temaKod: 'T2',
    tajukSoalan: 'Memupuk Semangat Perpaduan Kaum',
    soalanId: 't2-s1',
    tarikh: '2026-12-01 11:40',
    markahAkhir: 74,
    bintang: 2,
    gelaran: 'Penceramah Yakin',
    pecahan: { struktur: 32, wacana: 15, isi: 17, kelancaran: 10 },
    markahKuiz: 80,
    transkripLangkah: {
      B1: 'Pada pandangan saya, semangat perpaduan amat penting untuk mengekalkan keharmonian negara kita.',
      I: 'Masyarakat hendaklah menyertai aktiviti gotong-royong dan rumah terbuka bersama jiran pelbagai kaum.',
      C: 'Sebagai contoh, sambutan Hari Raya, Tahun Baharu Cina dan Deepavali dapat mengeratkan silaturahim.',
      A1: 'Hal ini demikian kerana interaksi yang kerap akan mengurangkan prasangka antara kaum.',
      R: 'Kesimpulannya, perpaduan yang utuh menjamin keamanan dan kemajuan Malaysia.',
    },
  },
  {
    id: 'demo-3',
    namaMurid: 'Nurul Izzati',
    kelas: '4 Amanah',
    emelMurid: 'izzati@sekolah.edu.my',
    temaKod: 'T3',
    tajukSoalan: 'Keunikan Budaya & Warisan Tempatan',
    soalanId: 't3-s1',
    tarikh: '2026-11-30 15:20',
    markahAkhir: 92,
    bintang: 3,
    gelaran: 'Juara BICARA',
    pecahan: { struktur: 40, wacana: 19, isi: 21, kelancaran: 12 },
    markahKuiz: 100,
    transkripLangkah: {
      B1: 'Pada hemat saya, warisan budaya tradisional wajar dipelihara agar tidak lapuk dek hujan, tak lekang dek panas.',
      I: 'Generasi muda perlu didedahkan kepada seni tradisional seperti batik, wau dan tarian zapin sejak di bangku sekolah.',
      C: 'Sebagai contoh, pihak sekolah boleh menganjurkan Minggu Warisan dan bengkel mencanting batik.',
      A1: 'Hal ini demikian kerana pendedahan awal dapat menanam rasa cinta dan bangga terhadap identiti bangsa.',
      R: 'Tuntasnya, usaha bersepadu semua pihak mampu memartabatkan budaya warisan negara di persada dunia.',
      A2: 'Seterusnya, bagaimanakah pula pandangan rakan saya tentang peranan media sosial mempromosikan budaya?',
    },
    maklumBalasCikgu: {
      ulasan: 'Tahniah Izzati! Penggunaan penanda wacana dan peribahasa sangat mantap. Teruskan kecemerlangan ini untuk Ujian Bertutur SPM!',
      namaCikgu: 'Cikgu Farah',
      tarikh: '2026-11-30 16:05',
      dibacaMurid: true,
    },
  },
  {
    id: 'demo-4',
    namaMurid: 'Daniel Hakim',
    kelas: '4 Amanah',
    emelMurid: 'daniel@sekolah.edu.my',
    temaKod: 'T4',
    tajukSoalan: 'Amalan Kitar Semula di Sekolah',
    soalanId: 't4-s1',
    tarikh: '2026-11-29 09:50',
    markahAkhir: 58,
    bintang: 1,
    gelaran: 'Perintis Bicara',
    pecahan: { struktur: 24, wacana: 11, isi: 14, kelancaran: 9 },
    markahKuiz: 65,
    transkripLangkah: {
      B1: 'Pada pendapat saya, kita mesti kitar semula sampah di sekolah.',
      I: 'Murid perlu buang kertas dan botol plastik ke dalam tong kitar semula.',
      C: 'Contohnya tong biru untuk kertas dan tong jingga untuk plastik.',
      A1: 'Sebab ini boleh kurangkan pencemaran alam sekitar.',
    },
  },
  {
    id: 'demo-5',
    namaMurid: 'Siti Khadijah',
    kelas: '5 Cemerlang',
    emelMurid: 'khadijah@sekolah.edu.my',
    temaKod: 'T1',
    tajukSoalan: 'Langkah Sekolah Memupuk Gaya Hidup Sihat',
    soalanId: 't1-s2',
    tarikh: '2026-12-01 14:05',
    markahAkhir: 83,
    bintang: 3,
    gelaran: 'Pemidato Cemerlang',
    pecahan: { struktur: 36, wacana: 16, isi: 19, kelancaran: 12 },
    markahKuiz: 85,
    transkripLangkah: {
      B1: 'Pada pendapat saya, pihak sekolah memainkan peranan besar dalam memupuk gaya hidup sihat dalam kalangan murid.',
      I: 'Sekolah wajar mewajibkan aktiviti senamrobik mingguan dan menyediakan menu berkhasiat di kantin.',
      C: 'Sebagai contoh, program 1Murid 1Sukan memberi peluang kepada semua pelajar bersenam secara konsisten.',
      A1: 'Hal ini demikian kerana badan yang cergas akan melahirkan minda yang cerdas dan fokus di dalam kelas.',
      R: 'Jelaslah bahawa persekitaran sekolah yang sihat membentuk generasi muda yang aktif dan produktif.',
      A2: 'Calon C, apakah cadangan anda untuk menggalakkan murid mengurangkan makanan ringan?',
    },
  },
];

function formatTarikhKini(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
}

interface SimpanRekodInput {
  namaMurid: string;
  kelas: string;
  emelMurid: string;
  temaKod: string;
  tajukSoalan: string;
  soalanId: string;
  markahAkhir: number;
  bintang: Bintang;
  gelaran: string;
  pecahan: PecahanMarkah;
  markahKuiz?: number;
  transkripLangkah: Partial<Record<BicaraStepKey, string>>;
}

interface TeacherState {
  cikgu: CikguProfile | null;
  rekodBertutur: RekodUjianBertutur[];
  logMasukCikgu: (profil: CikguProfile) => void;
  logKeluarCikgu: () => void;
  simpanRekodBertutur: (input: SimpanRekodInput) => void;
  kemasKiniMarkahKuiz: (namaMurid: string, soalanId: string, markahKuiz: number) => void;
  hantarMaklumBalas: (rekodId: string, ulasan: string, namaCikgu: string) => void;
  tandaSemuaDibaca: (namaMurid: string) => void;
}

export const useTeacherStore = create<TeacherState>()(
  persist(
    (set) => ({
      cikgu: null,
      rekodBertutur: REKOD_DEMO,

      logMasukCikgu: (profil) => set({ cikgu: profil }),
      logKeluarCikgu: () => set({ cikgu: null }),

      simpanRekodBertutur: (input) =>
        set((state) => {
          const baru: RekodUjianBertutur = {
            ...input,
            id: `rekod-${Date.now()}`,
            tarikh: formatTarikhKini(),
          };
          return { rekodBertutur: [baru, ...state.rekodBertutur] };
        }),

      kemasKiniMarkahKuiz: (namaMurid, soalanId, markahKuiz) =>
        set((state) => ({
          rekodBertutur: state.rekodBertutur.map((r) =>
            r.namaMurid.toLowerCase() === namaMurid.toLowerCase() && r.soalanId === soalanId
              ? { ...r, markahKuiz: Math.max(r.markahKuiz ?? 0, markahKuiz) }
              : r,
          ),
        })),

      hantarMaklumBalas: (rekodId, ulasan, namaCikgu) =>
        set((state) => ({
          rekodBertutur: state.rekodBertutur.map((r) =>
            r.id === rekodId
              ? {
                  ...r,
                  maklumBalasCikgu: {
                    ulasan: ulasan.trim(),
                    namaCikgu,
                    tarikh: formatTarikhKini(),
                    dibacaMurid: false,
                  },
                }
              : r,
          ),
        })),

      tandaSemuaDibaca: (namaMurid) =>
        set((state) => ({
          rekodBertutur: state.rekodBertutur.map((r) =>
            r.namaMurid.toLowerCase() === namaMurid.toLowerCase() && r.maklumBalasCikgu
              ? {
                  ...r,
                  maklumBalasCikgu: { ...r.maklumBalasCikgu, dibacaMurid: true },
                }
              : r,
          ),
        })),
    }),
    {
      name: 'bicara-teacher-store',
      version: 1,
    },
  ),
);
