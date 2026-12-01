/**
 * NotaBertemaPage.tsx — Modul A: Nota Bertema + Simulasi Perbincangan Berkumpulan.
 * Laluan: /tema/:temaId/nota dan /tema/:temaId/simulasi.
 * Selaras PRD.md §4.2 & DEVELOPMENT.md §5.1.
 */
import { useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Play, Square, Volume2 } from 'lucide-react';
import { GameTopHeader } from '@/components/layout/GameTopHeader';
import { dapatkanSoalan, dapatkanTema, formulaByKod, URUTAN_LANGKAH } from '@/data/bicaraData';
import { speakCalon, cancelSpeech } from '@/engines/voice/ttsSimulator';
import { cn } from '@/lib/cn';

export function NotaBertemaPage() {
  const { temaId } = useParams<{ temaId: string }>();
  const [carian] = useSearchParams();
  const lokasi = useLocation();
  const mod = lokasi.pathname.endsWith('/simulasi') ? 'simulasi' : 'nota';

  const tema = dapatkanTema(temaId);
  const soalanId = carian.get('soalan') ?? tema?.soalan[0]?.id;
  const soalan = dapatkanSoalan(temaId, soalanId);

  const [indeksIsi, setIndeksIsi] = useState(0);
  const [kosaAktif, setKosaAktif] = useState<string | null>(null);
  const [bersuara, setBersuara] = useState(false);

  const isi = soalan?.senaraiIsi[indeksIsi];

  const contohKosa = useMemo(() => {
    if (!kosaAktif || !soalan) return null;
    const nk = kosaAktif.toLowerCase();
    const padan = soalan.senaraiIsi.find((s) =>
      [...Object.values(s.langkah), s.tajukIsi].some((ayat) => ayat.toLowerCase().includes(nk)),
    );
    return padan ?? null;
  }, [kosaAktif, soalan]);

  const mainSimulasi = async () => {
    if (!soalan || bersuara) return;
    setBersuara(true);
    for (const s of soalan.senaraiIsi) {
      await speakCalon(
        s.calon,
        `${s.langkah.B1} ${s.langkah.I} ${s.langkah.C} ${s.langkah.A1} ${s.langkah.R} ${s.langkah.A2}`,
      );
    }
    setBersuara(false);
  };

  const hentiSimulasi = () => {
    cancelSpeech();
    setBersuara(false);
  };

  if (!tema || !soalan) {
    return (
      <div className="min-h-screen bg-parchment">
        <GameTopHeader />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="text-ink-soft">Tema atau soalan tidak dijumpai.</p>
          <Link to="/peta" className="mt-4 inline-block font-bold text-adventure underline">
            Kembali ke Peta
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-parchment pb-16">
      <GameTopHeader />

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <Link
          to="/peta"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-adventure"
        >
          <ArrowLeft size={16} /> Kembali ke Peta Pulau
        </Link>

        {/* Pengepala soalan */}
        <div className="mt-4 rounded-3xl border border-parchment-border bg-parchment-card p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-adventure/10 px-3 py-1 text-xs font-bold uppercase text-adventure">
              {tema.kodPin} · {soalan.labelAras}
            </span>
            <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-ink-soft">
              {mod === 'simulasi' ? 'Simulasi Perbincangan' : 'Nota Bertema'}
            </span>
          </div>
          <h1 className="mt-3 font-display text-xl font-extrabold text-ink sm:text-2xl">
            {soalan.soalan}
          </h1>
          <p className="mt-2 text-sm italic text-ink-soft">
            <strong className="not-italic">Kehendak Soalan:</strong> {soalan.kehendakSoalan}
          </p>
        </div>

        {/* Simulasi Calon A–D */}
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-parchment-border bg-parchment-card p-4">
          <Volume2 size={20} className="text-adventure" />
          <div className="flex-1">
            <p className="text-sm font-bold text-ink">Dengar Simulasi Perbincangan Calon</p>
            <p className="text-xs text-ink-soft">
              Setiap calon mempunyai talaan suara (pitch) tersendiri menggunakan speechSynthesis ms-MY.
            </p>
          </div>
          {bersuara ? (
            <button
              type="button"
              onClick={hentiSimulasi}
              className="flex items-center gap-1.5 rounded-xl border border-step-b bg-step-b/90 px-4 py-2 text-sm font-bold text-white"
            >
              <Square size={15} /> Henti
            </button>
          ) : (
            <button
              type="button"
              onClick={mainSimulasi}
              className="flex items-center gap-1.5 rounded-xl border border-gold bg-adventure px-4 py-2 text-sm font-bold text-white"
            >
              <Play size={15} /> Dengar Simulasi
            </button>
          )}
        </div>

        {/* Pemilih isi */}
        <div className="mt-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <BookOpen size={18} className="text-adventure" /> Peta Isi Penting
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {soalan.senaraiIsi.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndeksIsi(i)}
                className={cn(
                  'rounded-xl border px-3 py-2 text-left text-xs font-semibold transition',
                  i === indeksIsi
                    ? 'border-adventure bg-adventure/10 text-ink shadow'
                    : 'border-parchment-border bg-parchment-card text-ink-soft hover:border-adventure/50',
                )}
              >
                <span className="block text-[10px] uppercase text-adventure">
                  Isi {i + 1} · {s.calon}
                </span>
                {s.tajukIsi}
              </button>
            ))}
          </div>
        </div>

        {/* Pecahan B-I-C-A-R-A isi terpilih */}
        {isi && (
          <div className="mt-4 rounded-3xl border border-parchment-border bg-parchment-card p-5">
            <h3 className="font-display text-lg font-extrabold text-ink">{isi.tajukIsi}</h3>
            <div className="mt-3 space-y-2">
              {URUTAN_LANGKAH.map((kod) => {
                const step = formulaByKod[kod];
                return (
                  <div
                    key={kod}
                    className="flex gap-3 rounded-xl border border-parchment-border bg-parchment p-3"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white"
                      style={{ backgroundColor: step.warna }}
                    >
                      {step.huruf}
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-ink-soft">{step.nama}</p>
                      <p className="text-sm leading-relaxed text-ink">{isi.langkah[kod]}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bank kosa kata */}
        <div className="mt-6">
          <h2 className="font-display text-lg font-extrabold text-ink">
            Bank Kosa Kata &amp; Ungkapan Menarik
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {soalan.kosaKata.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKosaAktif((v) => (v === k ? null : k))}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                  kosaAktif === k
                    ? 'border-gold bg-gold/20 text-ink'
                    : 'border-parchment-border bg-parchment-card text-ink-soft hover:border-gold',
                )}
              >
                {k}
              </button>
            ))}
          </div>
          {kosaAktif && (
            <div className="mt-3 rounded-2xl border border-parchment-border bg-parchment-card p-4 text-sm">
              <p className="font-bold text-ink">“{kosaAktif}”</p>
              <p className="mt-1 text-ink-soft">
                {contohKosa
                  ? `Contoh penggunaan: ${Object.values(contohKosa.langkah).find((a) =>
                      a.toLowerCase().includes(kosaAktif.toLowerCase()),
                    )}`
                  : 'Selitkan istilah ini dalam hujah anda untuk meningkatkan markah kosa kata.'}
              </p>
            </div>
          )}
        </div>

        {/* CTA ke kuiz / latihan */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/tema/${tema.id}/kuiz?soalan=${soalan.id}`}
            className="rounded-2xl border border-gold bg-adventure px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-adventure-dark"
          >
            Seterusnya: Kuiz Interaktif →
          </Link>
          <Link
            to={`/permainan?tema=${tema.id}&soalan=${soalan.id}`}
            className="rounded-2xl border border-parchment-border bg-parchment-card px-5 py-3 text-sm font-bold text-ink transition hover:bg-parchment-border/40"
          >
            Latihan Bertutur →
          </Link>
        </div>
      </div>
    </div>
  );
}
