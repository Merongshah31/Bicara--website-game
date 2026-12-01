/**
 * IslandDashboardPage.tsx — 03 Peta BICARA (Dashboard Pulau) + 04 Modal Pilih Tahap & Modul.
 * Reka bentuk 100% sepadan FigCraft dengan peta pulau interaktif penuh skrin,
 * skrol tajuk perkamen, HUD kemajuan & profil pelajar, serta Petunjuk Peta.
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Star } from 'lucide-react';
import {
  PetaBicaraDashboard,
  STESEN_PETA,
  type StatusStesen,
  type StesenPeta,
} from '@/components/map/PetaBicaraDashboard';
import { senaraiTema } from '@/data/bicaraData';
import { istanaTerbuka, jumlahBintang, useGameStore } from '@/store/useGameStore';
import { useTeacherStore } from '@/store/useTeacherStore';
import { cn } from '@/lib/cn';
import type { TemaPulau } from '@/types/bicara';

type ModulTab = 'kuiz' | 'latihan';

const TAB_INFO: { id: ModulTab; label: string; ikon: typeof Star }[] = [
  { id: 'latihan', label: 'Latihan Bertutur', ikon: Mic },
  { id: 'kuiz', label: 'Kuiz Interaktif', ikon: Star },
];

// Nota: koordinat & gaya pin kini berada dalam src/components/map/PetaBicaraDashboard.tsx (STESEN_PETA).

export function IslandDashboardPage() {
  const navigate = useNavigate();
  const pelajar = useGameStore((s) => s.pelajar);
  const bintang = useGameStore((s) => s.bintang);
  const setSesiAktif = useGameStore((s) => s.setSesiAktif);
  const logKeluar = useGameStore((s) => s.logKeluar);
  const [pinAktif, setPinAktif] = useState<StesenPeta | null>(null);
  const [bukaFeedback, setBukaFeedback] = useState(false);

  const rekodBertutur = useTeacherStore((s) => s.rekodBertutur);
  const muatRekodDariSupabase = useTeacherStore((s) => s.muatRekodDariSupabase);
  const tandaSemuaDibaca = useTeacherStore((s) => s.tandaSemuaDibaca);

  useEffect(() => {
    void muatRekodDariSupabase();
  }, [muatRekodDariSupabase]);

  const senaraiFeedback = useMemo(() => {
    const emelAktif = (pelajar?.emel ?? '').toLowerCase();
    const namaAktif = (pelajar?.nama ?? '').toLowerCase();
    return rekodBertutur.filter(
      (r) =>
        r.maklumBalasCikgu &&
        ((emelAktif && r.emelMurid.toLowerCase() === emelAktif) ||
          (namaAktif && r.namaMurid.toLowerCase() === namaAktif)),
    );
  }, [rekodBertutur, pelajar?.emel, pelajar?.nama]);

  const bilBelumBaca = useMemo(
    () => senaraiFeedback.filter((r) => r.maklumBalasCikgu && !r.maklumBalasCikgu.dibacaMurid).length,
    [senaraiFeedback],
  );

  const totalBintang = jumlahBintang(bintang);
  const istana = istanaTerbuka(bintang);

  // Kira bilangan tema yang mempunyai sekurang-kurangnya 1 bintang
  const temaSelesaiCount = useMemo(
    () =>
      senaraiTema.filter((tema) =>
        tema.soalan.some((s) => (bintang[s.id] ?? 0) > 0),
      ).length,
    [bintang],
  );

  // Urutan rasmi perkembangan tema: T1 -> T2 -> T3 -> T4 -> T5 -> T6
  const kodAktifSemasa = useMemo(() => {
    const urutan = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'];
    for (const kod of urutan) {
      const tema = senaraiTema.find((t) => t.kodPin === kod);
      if (!tema) continue;
      const bintangTema = tema.soalan.reduce((sum, q) => sum + (bintang[q.id] ?? 0), 0);
      if (bintangTema === 0) return kod;
    }
    return null; // Semua tema T1-T6 sudah selesai!
  }, [bintang]);

  /** Gabungkan koordinat STESEN_PETA dengan status sebenar dari stor permainan. */
  const stesen = useMemo<StesenPeta[]>(
    () =>
      STESEN_PETA.map((s) => {
        if (s.jenis === 'bandar') return s;

        if (s.jenis === 'istana') {
          return {
            ...s,
            status: (istana ? 'terbuka' : 'terkunci') as StatusStesen,
            subtajuk: istana ? 'Terbuka • Lihat Sijil' : 'Kumpul 6 Tema • Sijil',
          };
        }

        const tema = senaraiTema.find((t) => t.id === s.temaId);
        if (!tema) return s;
        const bintangTema = tema.soalan.reduce((sum, q) => sum + (bintang[q.id] ?? 0), 0);
        const maksTema = tema.soalan.length * 3;

        let status: StatusStesen = 'terbuka';
        let subtajuk = `Terbuka  •  ${bintangTema}/${maksTema} ★`;
        if (bintangTema > 0) {
          status = 'selesai';
          subtajuk = `★★★  Selesai (${bintangTema}/${maksTema} ★)`;
        } else if (tema.kodPin === kodAktifSemasa) {
          status = 'aktif';
          subtajuk = '▶  SEDANG AKTIF';
        }

        return { ...s, status, subtajuk };
      }),
    [bintang, istana, kodAktifSemasa],
  );

  const temaBerkaitan = pinAktif?.temaId
    ? senaraiTema.find((t) => t.id === pinAktif.temaId)
    : undefined;

  const pilihPin = (pin: StesenPeta) => {
    if (pin.jenis === 'bandar') {
      navigate('/percubaan');
      return;
    }
    if (pin.jenis === 'istana') {
      navigate('/istana-juara');
      return;
    }
    setPinAktif(pin);
  };

  const bukaModul = (tab: ModulTab, soalanId: string, temaId: string) => {
    setSesiAktif({ temaId, soalanId });
    if (tab === 'latihan') navigate(`/permainan?tema=${temaId}&soalan=${soalanId}`);
    else navigate(`/tema/${temaId}/${tab}?soalan=${soalanId}`);
  };

  return (
    <div className="relative h-screen min-h-[680px] w-full overflow-hidden bg-[#1478B8]">
      {/* Peta BICARA — imej latar island-map.png + pin kedudukan peratus */}
      <PetaBicaraDashboard
        stesen={stesen}
        pelajar={{
          nama: pelajar?.nama ?? 'Ahmad Danial',
          kelas: pelajar?.kelas ?? 'Kelas 5 Bestari',
        }}
        kemajuan={{
          selesai: temaSelesaiCount,
          jumlah: senaraiTema.length,
          bintang: totalBintang,
        }}
        onPilihStesen={pilihPin}
        bilFeedbackBelumBaca={bilBelumBaca}
        onBukaFeedback={() => {
          setBukaFeedback(true);
          if (pelajar?.emel) void tandaSemuaDibaca(pelajar.emel);
        }}
        onKeluar={() => {
          logKeluar();
          navigate('/');
        }}
      />

      {/* Modal Maklum Balas Cikgu */}
      {bukaFeedback && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setBukaFeedback(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl border-[3px] border-[#F5B727] bg-[#EFF6FF] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between border-b-2 border-[#F5B727] px-5 py-4 text-white"
              style={{ background: 'linear-gradient(135deg, #073B8C, #1565C0)' }}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD84D]">
                  Ulasan &amp; Bimbingan
                </p>
                <h2 className="font-display text-lg font-extrabold">Maklum Balas Cikgu</h2>
              </div>
              <button
                type="button"
                onClick={() => setBukaFeedback(false)}
                className="rounded-xl border border-[#FFD84D]/50 bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"
              >
                ✕ Tutup
              </button>
            </div>

            <div className="max-h-[65vh] space-y-3 overflow-y-auto p-5">
              {senaraiFeedback.length === 0 ? (
                <div className="rounded-2xl border border-[#BFDBFE] bg-white p-6 text-center">
                  <p className="text-sm font-bold text-[#0A2558]">Belum ada maklum balas cikgu.</p>
                  <p className="mt-1 text-xs text-[#3B598A]">
                    Selesaikan Ujian Bertutur anda supaya cikgu dapat menyemak dan menghantar ulasan di sini.
                  </p>
                </div>
              ) : (
                senaraiFeedback.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border-2 border-[#BFDBFE] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#073B8C] px-2.5 py-0.5 text-[10px] font-extrabold text-[#FFD84D]">
                        {r.temaKod} · {r.markahAkhir}%
                      </span>
                      <span className="text-[11px] font-semibold text-[#3B598A]">
                        {r.maklumBalasCikgu?.tarikh}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-extrabold text-[#0A2558]">{r.tajukSoalan}</p>
                    <p className="mt-2 rounded-xl border border-[#F5B727]/60 bg-[#FEFCE8] p-3 text-xs leading-relaxed text-[#0A2558]">
                      “{r.maklumBalasCikgu?.ulasan}”
                    </p>
                    <p className="mt-2 text-right text-[11px] font-bold text-[#0D47A1]">
                      — {r.maklumBalasCikgu?.namaCikgu}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* HUD (tajuk, kemajuan, profil pelajar, legenda) disediakan oleh <PetaBicaraDashboard /> */}

      {/* Legenda status pin disediakan oleh <PetaBicaraDashboard /> */}

      {/* Modal 04 — Popup Tema & Pilih Tahap */}
      {pinAktif && temaBerkaitan && (
        <ModalTema
          pin={pinAktif}
          tema={temaBerkaitan}
          bintang={bintang}
          onTutup={() => setPinAktif(null)}
          onBukaModul={bukaModul}
        />
      )}
    </div>
  );
}

function ModalTema({
  pin,
  tema,
  bintang,
  onTutup,
  onBukaModul,
}: {
  pin: StesenPeta;
  tema: TemaPulau;
  bintang: Record<string, number>;
  onTutup: () => void;
  onBukaModul: (tab: ModulTab, soalanId: string, temaId: string) => void;
}) {
  const [indeksSoalan, setIndeksSoalan] = useState(0);
  const [tab, setTab] = useState<ModulTab>('latihan');
  const soalan = tema.soalan[indeksSoalan];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs" onClick={onTutup}>
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border-[3px] border-[#F5B727] bg-[#EFF6FF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pengepala tema */}
        <div
          className="flex items-center justify-between gap-3 border-b-2 border-[#F5B727] px-6 py-4 text-white"
          style={{ background: 'linear-gradient(135deg, #073B8C, #1565C0)' }}
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD84D]">
              {tema.kodPin} · {tema.lokasiPeta}
            </p>
            <h2 className="font-display text-xl font-extrabold">
              {tema.namaTema.replace(/^TEMA \d+:\s*/, '')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onTutup}
            className="rounded-xl border border-[#FFD84D]/50 bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"
          >
            ✕ Tutup
          </button>
        </div>

        <div className="max-h-[72vh] overflow-y-auto p-6">
          {/* 3 Tahap Cabaran */}
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#0A2558]">
            Pilih Aras Cabaran
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {tema.soalan.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndeksSoalan(i)}
                className={cn(
                  'rounded-2xl border-2 p-3 text-left transition',
                  i === indeksSoalan
                    ? 'border-[#0D47A1] bg-[#DBEAFE] shadow-sm'
                    : 'border-[#BFDBFE] bg-white hover:border-[#0D47A1]/60',
                )}
              >
                <span className="text-[11px] font-extrabold uppercase text-[#0D47A1]">{s.labelAras}</span>
                <p className="mt-0.5 text-xs font-bold text-[#0A2558]">{s.tajukRingkas}</p>
              </button>
            ))}
          </div>

          {/* Soalan semasa */}
          <div className="mt-4 rounded-2xl border-2 border-[#BFDBFE] bg-white p-4">
            <p className="text-sm font-bold leading-relaxed text-[#0A2558]">{soalan.soalan}</p>
            <p className="mt-2 text-xs italic text-[#3B598A]">Kehendak soalan: {soalan.kehendakSoalan}</p>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs font-extrabold text-[#3B598A]">Bintang:</span>
              {(() => {
                const b = bintang[soalan.id] ?? 0;
                return (
                  <span className="text-sm text-[#F5B727]">
                    {'★'.repeat(b)}
                    <span className="text-[#CBD5E1]">{'★'.repeat(3 - b)}</span>
                  </span>
                );
              })()}
            </div>
          </div>

          {/* Tab aktiviti */}
          <p className="mb-2 mt-4 text-xs font-extrabold uppercase tracking-wide text-[#0A2558]">
            Pilih Aktiviti Pembelajaran
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {TAB_INFO.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex items-center gap-2 rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold transition',
                  tab === t.id
                    ? 'border-[#F5B727] bg-[#FEF9C3] text-[#0A2558]'
                    : 'border-[#BFDBFE] bg-white text-[#3B598A] hover:border-[#F5B727]/80',
                )}
              >
                <t.ikon size={17} className={tab === t.id ? 'text-[#0D47A1]' : 'text-[#3B598A]'} />
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onBukaModul(tab, soalan.id, tema.id)}
            className="mt-5 w-full rounded-2xl border-2 border-[#F5B727] bg-[#0D47A1] py-3 text-sm font-extrabold text-white shadow-[0_5px_0_#072963] transition hover:bg-[#073B8C]"
          >
            Mula Aktiviti →
          </button>
        </div>
      </div>
    </div>
  );
}
