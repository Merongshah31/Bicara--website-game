/**
 * LeaderboardModal.tsx — Papan Pendahulu (Ranking Leaderboard) Pelajar BICARA.
 * Mengira kedudukan setiap pelajar berdasarkan gabungan markah Kuiz Interaktif
 * dan Latihan Bertutur daripada rekod Supabase (ambil markah terbaik bagi setiap soalan).
 */
import { useMemo, useState } from 'react';
import { Crown, Medal, Mic, RefreshCw, Star, Trophy, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { RekodUjianBertutur } from '@/types/bicara';

type KategoriRanking = 'keseluruhan' | 'kuiz' | 'bertutur';

export interface EntriLeaderboard {
  kunci: string;
  namaMurid: string;
  kelas: string;
  emelMurid: string;
  jumlahKuiz: number;
  bilKuiz: number;
  jumlahBertutur: number;
  bilBertutur: number;
  jumlahBintang: number;
  jumlahSkor: number;
}

export function binaLeaderboard(rekod: RekodUjianBertutur[]): EntriLeaderboard[] {
  // Himpun mengikut pelajar -> soalanId (ambil markah tertinggi bagi setiap soalan)
  const petaMurid = new Map<
    string,
    {
      namaMurid: string;
      kelas: string;
      emelMurid: string;
      soalan: Map<string, { kuiz: number; bertutur: number; bintang: number }>;
    }
  >();

  for (const r of rekod) {
    const kunci = (r.emelMurid || r.namaMurid).trim().toLowerCase();
    if (!kunci) continue;

    let entri = petaMurid.get(kunci);
    if (!entri) {
      entri = {
        namaMurid: r.namaMurid,
        kelas: r.kelas || '-',
        emelMurid: r.emelMurid,
        soalan: new Map(),
      };
      petaMurid.set(kunci, entri);
    }

    const lama = entri.soalan.get(r.soalanId) ?? { kuiz: 0, bertutur: 0, bintang: 0 };
    entri.soalan.set(r.soalanId, {
      kuiz: Math.max(lama.kuiz, r.markahKuiz ?? 0),
      bertutur: Math.max(lama.bertutur, r.markahAkhir ?? 0),
      bintang: Math.max(lama.bintang, r.bintang ?? 0),
    });
  }

  const hasil: EntriLeaderboard[] = [];
  for (const [kunci, data] of petaMurid.entries()) {
    let jumlahKuiz = 0;
    let bilKuiz = 0;
    let jumlahBertutur = 0;
    let bilBertutur = 0;
    let jumlahBintang = 0;

    for (const s of data.soalan.values()) {
      if (s.kuiz > 0) {
        jumlahKuiz += s.kuiz;
        bilKuiz += 1;
      }
      if (s.bertutur > 0) {
        jumlahBertutur += s.bertutur;
        bilBertutur += 1;
      }
      jumlahBintang += s.bintang;
    }

    hasil.push({
      kunci,
      namaMurid: data.namaMurid,
      kelas: data.kelas,
      emelMurid: data.emelMurid,
      jumlahKuiz,
      bilKuiz,
      jumlahBertutur,
      bilBertutur,
      jumlahBintang,
      jumlahSkor: jumlahKuiz + jumlahBertutur,
    });
  }

  return hasil;
}

interface LeaderboardModalProps {
  rekod: RekodUjianBertutur[];
  emelAktif?: string;
  namaAktif?: string;
  sedangMuat?: boolean;
  onMuatSemula?: () => void;
  onTutup: () => void;
}

export function LeaderboardModal({
  rekod,
  emelAktif,
  namaAktif,
  sedangMuat = false,
  onMuatSemula,
  onTutup,
}: LeaderboardModalProps) {
  const [kategori, setKategori] = useState<KategoriRanking>('keseluruhan');

  const senarai = useMemo(() => {
    const asas = binaLeaderboard(rekod);
    return [...asas].sort((a, b) => {
      if (kategori === 'kuiz') {
        return b.jumlahKuiz - a.jumlahKuiz || b.jumlahSkor - a.jumlahSkor;
      }
      if (kategori === 'bertutur') {
        return b.jumlahBertutur - a.jumlahBertutur || b.jumlahBintang - a.jumlahBintang;
      }
      return b.jumlahSkor - a.jumlahSkor || b.jumlahBintang - a.jumlahBintang;
    });
  }, [rekod, kategori]);

  const adalahPenggunaAktif = (e: EntriLeaderboard) => {
    const emel = (emelAktif ?? '').trim().toLowerCase();
    const nama = (namaAktif ?? '').trim().toLowerCase();
    return Boolean(
      (emel && e.emelMurid.toLowerCase() === emel) ||
        (nama && e.namaMurid.toLowerCase() === nama),
    );
  };

  const mataUtama = (e: EntriLeaderboard) => {
    if (kategori === 'kuiz') return e.jumlahKuiz;
    if (kategori === 'bertutur') return e.jumlahBertutur;
    return e.jumlahSkor;
  };

  const podium = senarai.slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onTutup}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border-[3px] border-[#F5B727] bg-[#EFF6FF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pengepala Biru Diraja + Kuning Emas */}
        <div
          className="flex items-center justify-between gap-3 border-b-2 border-[#F5B727] px-5 py-4 text-white"
          style={{ background: 'linear-gradient(135deg, #073B8C, #1565C0)' }}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#FFD84D] bg-[#F5B727] text-[#073B8C]">
              <Trophy size={20} />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD84D]">
                Papan Pendahulu BICARA
              </p>
              <h2 className="font-display text-lg font-extrabold sm:text-xl">
                Ranking Leaderboard Pelajar
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onMuatSemula && (
              <button
                type="button"
                onClick={onMuatSemula}
                disabled={sedangMuat}
                title="Muat semula ranking terkini"
                className="rounded-xl border border-[#FFD84D]/50 bg-white/15 p-2 text-white transition hover:bg-white/25 disabled:opacity-50"
              >
                <RefreshCw size={14} className={sedangMuat ? 'animate-spin' : ''} />
              </button>
            )}
            <button
              type="button"
              onClick={onTutup}
              className="inline-flex items-center gap-1 rounded-xl border border-[#FFD84D]/50 bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"
            >
              <X size={14} /> Tutup
            </button>
          </div>
        </div>

        {/* Tab Kategori */}
        <div className="border-b border-[#BFDBFE] bg-white px-5 py-3">
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#EFF6FF] p-1">
            {(
              [
                { id: 'keseluruhan', label: '🏆 Keseluruhan' },
                { id: 'kuiz', label: '⭐ Kuiz Interaktif' },
                { id: 'bertutur', label: '🎤 Latihan Bertutur' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setKategori(t.id)}
                className={cn(
                  'rounded-xl py-2 text-xs font-extrabold transition',
                  kategori === t.id
                    ? 'bg-[#073B8C] text-[#FFD84D] shadow-xs'
                    : 'text-[#3B598A] hover:text-[#073B8C]',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[68vh] overflow-y-auto p-5">
          {senarai.length === 0 ? (
            <div className="rounded-2xl border border-[#BFDBFE] bg-white p-8 text-center">
              <Trophy size={34} className="mx-auto text-[#F5B727]" />
              <p className="mt-2 font-display text-base font-extrabold text-[#0A2558]">
                Belum ada rekod ranking lagi
              </p>
              <p className="mt-1 text-xs text-[#3B598A]">
                Selesaikan <strong>Kuiz Interaktif</strong> atau <strong>Latihan Bertutur</strong> untuk
                mula mengumpul mata dan mendaki papan pendahulu!
              </p>
            </div>
          ) : (
            <>
              {/* Podium 3 Teratas */}
              <div className="mb-5 grid grid-cols-3 gap-2.5">
                {podium.map((e, idx) => {
                  const warnaKad =
                    idx === 0
                      ? 'border-[#F5B727] bg-gradient-to-b from-[#FEF9C3] to-white'
                      : idx === 1
                        ? 'border-[#94A3B8] bg-gradient-to-b from-[#F1F5F9] to-white'
                        : 'border-[#D97706]/60 bg-gradient-to-b from-[#FFEDD5] to-white';
                  return (
                    <div
                      key={e.kunci}
                      className={cn(
                        'rounded-2xl border-2 p-3 text-center shadow-xs',
                        warnaKad,
                      )}
                    >
                      <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#073B8C] text-[#FFD84D]">
                        {idx === 0 ? (
                          <Crown size={16} />
                        ) : (
                          <Medal size={16} />
                        )}
                      </div>
                      <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#3B598A]">
                        Tempat #{idx + 1}
                      </p>
                      <p className="mt-0.5 truncate font-display text-sm font-extrabold text-[#0A2558]">
                        {e.namaMurid}
                      </p>
                      <p className="truncate text-[10px] font-semibold text-[#3B598A]">
                        {e.kelas}
                      </p>
                      <p className="mt-1.5 font-display text-lg font-extrabold text-[#073B8C]">
                        {mataUtama(e)}{' '}
                        <span className="text-[10px] font-bold text-[#3B598A]">mata</span>
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Jadual Penuh */}
              <div className="space-y-2">
                {senarai.map((e, idx) => {
                  const saya = adalahPenggunaAktif(e);
                  return (
                    <div
                      key={e.kunci}
                      className={cn(
                        'flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 transition',
                        saya
                          ? 'border-[#F5B727] bg-[#FEFCE8] shadow-sm'
                          : 'border-[#BFDBFE] bg-white',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold',
                            idx === 0
                              ? 'bg-[#F5B727] text-[#073B8C]'
                              : idx === 1
                                ? 'bg-[#CBD5E1] text-[#0F172A]'
                                : idx === 2
                                  ? 'bg-[#FDBA74] text-[#7C2D12]'
                                  : 'bg-[#EFF6FF] text-[#073B8C]',
                          )}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate font-display text-sm font-extrabold text-[#0A2558]">
                              {e.namaMurid}
                            </p>
                            {saya && (
                              <span className="rounded-full bg-[#073B8C] px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#FFD84D]">
                                Anda
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-[#3B598A]">{e.kelas}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span
                          className="inline-flex items-center gap-1 rounded-lg bg-[#DBEAFE] px-2 py-1 text-[#073B8C]"
                          title="Jumlah markah Kuiz Interaktif"
                        >
                          <Star size={12} className="fill-[#0D47A1] text-[#0D47A1]" />
                          Kuiz: {e.jumlahKuiz}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 rounded-lg bg-[#FEF9C3] px-2 py-1 text-[#92400E]"
                          title="Jumlah markah Latihan Bertutur"
                        >
                          <Mic size={12} />
                          Bertutur: {e.jumlahBertutur}
                        </span>
                        <span className="rounded-xl bg-[#073B8C] px-3 py-1 font-display text-xs font-extrabold text-[#FFD84D]">
                          {mataUtama(e)} mata
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
