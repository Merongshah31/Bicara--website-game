/**
 * LatihanPercubaanPage.tsx — Percubaan & Uji Mikrofon Masa Nyata.
 * Membantu pelajar menguji akses mikrofon, aras kelantangan, gelombang audio 24-bar,
 * pengecaman suara Bahasa Melayu (ms-MY), serta mendengar semula rakaman suara ujian
 * sebelum memulakan cabaran bertutur di Pulau BICARA.
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Waves,
} from 'lucide-react';
import { GameTopHeader } from '@/components/layout/GameTopHeader';
import { useVoiceEngine } from '@/engines/voice/useVoiceEngine';
import { cn } from '@/lib/cn';

const BAR_COUNT = 24;

export function LatihanPercubaanPage() {
  const navigate = useNavigate();
  const [suaraPernahDikesan, setSuaraPernahDikesan] = useState(false);
  const [tahapAudio, setTahapAudio] = useState(0);
  const [barHeights, setBarHeights] = useState<number[]>(() => Array(BAR_COUNT).fill(10));

  const voice = useVoiceEngine();
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (voice.isSpeaking) setSuaraPernahDikesan(true);
  }, [voice.isSpeaking]);

  useEffect(() => {
    if (voice.status !== 'merakam') {
      setTahapAudio(0);
      setBarHeights(Array(BAR_COUNT).fill(10));
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = () => {
      const data = voice.audioDataRef.current;
      const level = Math.min(100, Math.round(data.normalized * 140));
      setTahapAudio(level);
      const nextBars = Array.from({ length: BAR_COUNT }, (_, i) => {
        const bin = data.fftBins[i % data.fftBins.length] ?? 0;
        return Math.max(8, Math.min(100, Math.round(bin * 125 + data.normalized * 30)));
      });
      setBarHeights(nextBars);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [voice.status, voice.audioDataRef]);

  const transkripPenuh = `${voice.finalTranscript} ${voice.interimTranscript}`.trim();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#073B8C] via-[#0D47A1] to-[#062B6B] text-white">
      <GameTopHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Bar Atas: Kembali & Tajuk */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (voice.status === 'merakam') voice.stop();
                navigate('/peta');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gold/60 bg-[#123982] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#19479C]"
            >
              <ArrowLeft size={15} /> Kembali ke Peta
            </button>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#FFD426] sm:text-2xl">
                Latihan Percubaan — Uji Mikrofon
              </h1>
              <p className="text-xs text-white/75">
                Pastikan mikrofon anda berfungsi dengan jelas sebelum memulakan cabaran di Pulau BICARA.
              </p>
            </div>
          </div>
        </div>

        {/* Studio Ujian Mikrofon */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]"
        >
          {/* Kiri: Mikrofon, Gelombang & Main Semula */}
          <div className="flex flex-col items-center rounded-3xl border-2 border-[#FFD426] bg-[#092154]/90 p-6 text-center shadow-2xl">
            <div className="mb-3 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold">
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  voice.status === 'merakam'
                    ? voice.isSpeaking
                      ? 'animate-ping bg-[#6BE385]'
                      : 'bg-[#FFD426]'
                    : 'bg-slate-400',
                )}
              />
              <span>
                {voice.status === 'merakam'
                  ? voice.isSpeaking
                    ? 'SUARA DIKESAN! MIKROFON BERFUNGSI BAIK'
                    : 'MIKROFON AKTIF — CUBA SEBUT "SELAMAT SEJAHTERA"'
                  : 'TEKAN BUTANG MIKROFON UNTUK MULA UJIAN'}
              </span>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                if (voice.status === 'merakam') voice.stop();
                else void voice.start();
              }}
              className={cn(
                'relative my-4 flex h-32 w-32 items-center justify-center rounded-full border-4 shadow-2xl transition',
                voice.status === 'merakam'
                  ? 'border-[#FFD426] bg-[#E63946] shadow-[0_0_35px_rgba(230,57,70,0.65)]'
                  : 'border-[#FFD426] bg-[#2E8B3C] shadow-[0_0_28px_rgba(46,139,60,0.55)]',
              )}
              aria-label={voice.status === 'merakam' ? 'Henti Ujian Mikrofon' : 'Mula Ujian Mikrofon'}
            >
              {voice.status === 'merakam' ? (
                <Square size={42} className="fill-white text-white" />
              ) : (
                <Mic size={48} className="text-white" />
              )}
            </motion.button>

            <p className="text-xs font-bold text-white/75">
              {voice.status === 'merakam'
                ? `Merakam ujian… (${voice.recordingSeconds}s) · Klik petak merah untuk berhenti`
                : 'Klik ikon mikrofon dan bercakap dengan suara yang jelas'}
            </p>

            {/* Visualisasi Gelombang 24 Bar */}
            <div className="mt-5 flex h-24 w-full max-w-md items-end justify-center gap-1.5 rounded-2xl border border-white/15 bg-[#06173B] px-4 py-3">
              {barHeights.map((h, i) => (
                <div
                  key={i}
                  className="w-2.5 rounded-full transition-all duration-75"
                  style={{
                    height: `${h}%`,
                    backgroundColor: h > 55 ? '#FFD426' : h > 28 ? '#6BE385' : '#3B82F6',
                  }}
                />
              ))}
            </div>

            {/* Meter Kelantangan */}
            <div className="mt-4 w-full max-w-md">
              <div className="mb-1 flex justify-between text-[11px] font-bold text-white/75">
                <span className="inline-flex items-center gap-1">
                  <Waves size={13} className="text-[#FFD426]" /> Aras Kelantangan Suara
                </span>
                <span>{tahapAudio}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#23B26D] via-[#FFD426] to-[#E63946] transition-all duration-75"
                  style={{ width: `${tahapAudio}%` }}
                />
              </div>
            </div>

            {/* Ralat Mikrofon */}
            {voice.error && (
              <div className="mt-4 w-full max-w-md rounded-2xl border border-red-400/60 bg-red-950/70 p-3 text-left text-xs text-red-100">
                <p className="font-bold">⚠️ {voice.error.mesej}</p>
                <button
                  type="button"
                  onClick={() => {
                    voice.clearError();
                    void voice.start();
                  }}
                  className="mt-2 rounded-lg bg-white/15 px-3 py-1 font-bold text-white hover:bg-white/25"
                >
                  Cuba Semula Kebenaran Mikrofon
                </button>
              </div>
            )}

            {/* Main Semula Rakaman Ujian */}
            {voice.audioUrl && (
              <div className="mt-5 w-full max-w-md rounded-2xl border border-gold/40 bg-white/10 p-3">
                <p className="mb-2 text-xs font-bold text-[#FFD426]">
                  ▶ Dengar Semula Suara Ujian Anda:
                </p>
                <audio controls src={voice.audioUrl} className="w-full" />
              </div>
            )}
          </div>

          {/* Kanan: Senarai Semak Diagnostik & Transkrip */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-white/20 bg-[#092154]/85 p-6 shadow-2xl">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#FFD426]">
                Status Semakan Mikrofon
              </h2>
              <p className="mt-1 text-xs text-white/75">
                Pastikan semua semakan di bawah menyala hijau sebelum masuk ke permainan.
              </p>

              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
                  <span className="font-bold">1. Akses Mikrofon Pelayar</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold',
                      voice.status === 'merakam' || suaraPernahDikesan || voice.audioUrl
                        ? 'bg-[#23B26D]/25 text-[#6BE385]'
                        : 'bg-white/10 text-white/60',
                    )}
                  >
                    <CheckCircle2 size={13} />
                    {voice.status === 'merakam' || suaraPernahDikesan || voice.audioUrl
                      ? 'Aktif'
                      : 'Menunggu'}
                  </span>
                </li>

                <li className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
                  <span className="font-bold">2. Pengesanan Isyarat Suara</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold',
                      suaraPernahDikesan
                        ? 'bg-[#23B26D]/25 text-[#6BE385]'
                        : 'bg-white/10 text-white/60',
                    )}
                  >
                    <CheckCircle2 size={13} />
                    {suaraPernahDikesan ? 'Suara Jelas!' : 'Cuba Bercakap'}
                  </span>
                </li>

                <li className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
                  <span className="font-bold">3. Pengecaman Bahasa Melayu</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold',
                      voice.sttSupported
                        ? 'bg-[#23B26D]/25 text-[#6BE385]'
                        : 'bg-amber-500/25 text-amber-200',
                    )}
                  >
                    <CheckCircle2 size={13} />
                    {voice.sttSupported ? 'ms-MY Disokong' : 'Mod Rakaman Kendiri'}
                  </span>
                </li>
              </ul>

              <div className="mt-4 rounded-2xl border border-white/15 bg-[#06173B] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD426]">
                  Apa yang Mikrofon Dengar (ms-MY):
                </p>
                <p className="mt-2 min-h-[56px] text-sm font-semibold text-white/95">
                  {transkripPenuh || (
                    <span className="italic text-white/45">
                      Cuba sebut: “Selamat sejahtera, saya bersedia untuk bermain BICARA.”
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  voice.reset();
                  setSuaraPernahDikesan(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15"
              >
                <RotateCcw size={14} /> Reset Ujian
              </button>
              <button
                type="button"
                onClick={() => {
                  if (voice.status === 'merakam') voice.stop();
                  navigate('/peta');
                }}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#FFD426] bg-[#2E8B3C] px-5 py-2.5 text-sm font-extrabold text-white shadow-lg hover:bg-[#23702F]"
              >
                Bersedia · Ke Peta Pulau <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
