/**
 * Zustand store — Auth pelajar & kemajuan (bintang, markah kuiz) yang disegerakkan terus ke Supabase.
 */
import { create } from 'zustand';
import { BINTANG_MAKSIMUM } from '@/data/bicaraData';
import {
  logKeluarSupabase,
  muatKemajuanMuridSupabase,
  simpanKemajuanSupabase,
} from '@/lib/supabaseService';
import type { Bintang, PelajarProfile, SesiAktif } from '@/types/bicara';

interface GameState {
  /** Profil pelajar aktif (null = belum log masuk) */
  pelajar: PelajarProfile | null;
  /** Peta soalanId -> bintang (0-3) */
  bintang: Record<string, Bintang>;
  /** Peta soalanId -> markah kuiz tertinggi (0-100) */
  kuizMarkah: Record<string, number>;
  /** Sesi permainan aktif */
  sesiAktif: SesiAktif | null;

  daftar: (profil: PelajarProfile) => void;
  logMasuk: (profil: PelajarProfile) => void;
  logKeluar: () => void;
  muatKemajuanDariSupabase: (userId: string) => Promise<void>;

  tetapkanBintang: (soalanId: string, bintang: Bintang) => void;
  tetapkanKuiz: (soalanId: string, markah: number) => void;
  setSesiAktif: (sesi: SesiAktif | null) => void;
  resetKemajuan: () => void;
}

export const useGameStore = create<GameState>()((set, get) => ({
  pelajar: null,
  bintang: {},
  kuizMarkah: {},
  sesiAktif: null,

  daftar: (profil) => set({ pelajar: profil }),
  logMasuk: (profil) => set({ pelajar: profil }),

  logKeluar: () => {
    void logKeluarSupabase();
    set({ pelajar: null, bintang: {}, kuizMarkah: {}, sesiAktif: null });
  },

  muatKemajuanDariSupabase: async (userId) => {
    const { bintang, kuizMarkah } = await muatKemajuanMuridSupabase(userId);
    set({ bintang, kuizMarkah });
  },

  tetapkanBintang: (soalanId, bintangBaharu) =>
    set((state) => {
      const sebelum = state.bintang[soalanId] ?? 0;
      if (bintangBaharu <= sebelum) return state;
      const bintang = { ...state.bintang, [soalanId]: bintangBaharu };
      const userId = state.pelajar?.id;
      if (userId) {
        const markahKuiz = state.kuizMarkah[soalanId] ?? 0;
        void simpanKemajuanSupabase(userId, soalanId, bintangBaharu, markahKuiz);
      }
      return { bintang };
    }),

  tetapkanKuiz: (soalanId, markah) =>
    set((state) => {
      const sebelum = state.kuizMarkah[soalanId] ?? 0;
      if (markah <= sebelum) return state;
      const kuizMarkah = { ...state.kuizMarkah, [soalanId]: markah };
      const userId = state.pelajar?.id;
      if (userId) {
        const b = get().bintang[soalanId] ?? 0;
        void simpanKemajuanSupabase(userId, soalanId, b, markah);
      }
      return { kuizMarkah };
    }),

  setSesiAktif: (sesi) => set({ sesiAktif: sesi }),

  resetKemajuan: () => set({ bintang: {}, kuizMarkah: {}, sesiAktif: null }),
}));

/* ============================================================
   Pemilih (Selectors)
   ============================================================ */

/** Jumlah bintang terkumpul merentasi semua soalan. */
export function jumlahBintang(bintang: Record<string, Bintang>): number {
  return Object.values(bintang).reduce<number>((sum, b) => sum + b, 0);
}

/** Istana Juara terbuka apabila sekurang-kurangnya 1 bintang pada setiap soalan. */
export function istanaTerbuka(bintang: Record<string, Bintang>): boolean {
  const dikunci = Object.values(bintang).filter((b) => b > 0).length;
  const jumlahSoalan = BINTANG_MAKSIMUM / 3;
  return dikunci >= jumlahSoalan;
}

/** Kemajuan keseluruhan 0..1 */
export function kemajuanKeseluruhan(bintang: Record<string, Bintang>): number {
  if (BINTANG_MAKSIMUM === 0) return 0;
  return Math.min(1, jumlahBintang(bintang) / BINTANG_MAKSIMUM);
}
