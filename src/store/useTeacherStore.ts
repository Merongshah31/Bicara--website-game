/**
 * useTeacherStore.ts — Stor Zustand untuk akaun Cikgu, rekod markah &
 * penghantaran Ujian Bertutur murid, serta maklum balas cikgu yang disegerakkan terus ke Supabase.
 */
import { create } from 'zustand';
import {
  hantarMaklumBalasSupabase,
  logKeluarSupabase,
  muatSemuaRekodBertuturSupabase,
  muatSenaraiMuridSupabase,
  simpanMarkahKuizKeRekodSupabase,
  simpanRekodBertuturSupabase,
  tandaSemuaDibacaSupabase,
  type MuridBerdaftar,
} from '@/lib/supabaseService';
import type {
  BicaraStepKey,
  Bintang,
  CikguProfile,
  PecahanMarkah,
  RekodUjianBertutur,
} from '@/types/bicara';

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
  userId?: string | null;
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

interface SimpanKuizInput {
  userId?: string | null;
  namaMurid: string;
  kelas: string;
  emelMurid: string;
  temaKod: string;
  tajukSoalan: string;
  soalanId: string;
  markahKuiz: number;
}

interface TeacherState {
  cikgu: CikguProfile | null;
  senaraiMurid: MuridBerdaftar[];
  rekodBertutur: RekodUjianBertutur[];
  sedangMuat: boolean;
  logMasukCikgu: (profil: CikguProfile) => void;
  logKeluarCikgu: () => void;
  muatRekodDariSupabase: () => Promise<void>;
  simpanRekodBertutur: (input: SimpanRekodInput) => Promise<void>;
  simpanRekodKuiz: (input: SimpanKuizInput) => Promise<void>;
  hantarMaklumBalas: (rekodId: string, ulasan: string, namaCikgu: string) => Promise<boolean>;
  tandaSemuaDibaca: (emelMurid: string) => Promise<void>;
}

export const useTeacherStore = create<TeacherState>()((set) => ({
  cikgu: null,
  senaraiMurid: [],
  rekodBertutur: [],
  sedangMuat: false,

  logMasukCikgu: (profil) => set({ cikgu: profil }),

  logKeluarCikgu: () => {
    void logKeluarSupabase();
    set({ cikgu: null });
  },

  muatRekodDariSupabase: async () => {
    set({ sedangMuat: true });
    const [rekod, murid] = await Promise.all([
      muatSemuaRekodBertuturSupabase(),
      muatSenaraiMuridSupabase(),
    ]);
    set({ rekodBertutur: rekod, senaraiMurid: murid, sedangMuat: false });
  },

  simpanRekodBertutur: async (input) => {
    const tersimpan = await simpanRekodBertuturSupabase(input.userId ?? null, input);
    if (tersimpan) {
      set((state) => ({
        rekodBertutur: [
          tersimpan,
          ...state.rekodBertutur.filter((r) => r.id !== tersimpan.id),
        ],
      }));
      return;
    }
    // Fallback memori sementara jika rangkaian terganggu
    const tempatan: RekodUjianBertutur = {
      id: `rekod-${Date.now()}`,
      namaMurid: input.namaMurid,
      kelas: input.kelas,
      emelMurid: input.emelMurid,
      temaKod: input.temaKod,
      tajukSoalan: input.tajukSoalan,
      soalanId: input.soalanId,
      tarikh: formatTarikhKini(),
      markahAkhir: input.markahAkhir,
      bintang: input.bintang,
      gelaran: input.gelaran,
      pecahan: input.pecahan,
      markahKuiz: input.markahKuiz,
      transkripLangkah: input.transkripLangkah,
    };
    set((state) => ({ rekodBertutur: [tempatan, ...state.rekodBertutur] }));
  },

  simpanRekodKuiz: async (input) => {
    const tersimpan = await simpanMarkahKuizKeRekodSupabase(input.userId ?? null, input);
    if (tersimpan) {
      set((state) => ({
        rekodBertutur: [
          tersimpan,
          ...state.rekodBertutur.filter((r) => r.id !== tersimpan.id),
        ],
      }));
    }
  },

  hantarMaklumBalas: async (rekodId, ulasan, namaCikgu) => {
    const berjaya = await hantarMaklumBalasSupabase(rekodId, ulasan, namaCikgu);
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
    }));
    return berjaya;
  },

  tandaSemuaDibaca: async (emelMurid) => {
    await tandaSemuaDibacaSupabase(emelMurid);
    set((state) => ({
      rekodBertutur: state.rekodBertutur.map((r) =>
        r.emelMurid.toLowerCase() === emelMurid.toLowerCase() && r.maklumBalasCikgu
          ? {
              ...r,
              maklumBalasCikgu: { ...r.maklumBalasCikgu, dibacaMurid: true },
            }
          : r,
      ),
    }));
  },
}));
