/**
 * BicaraHeroMic.tsx — Mikrofon 3D BICARA + gelombang emas + 6 butang B-I-C-A-R-A
 * + bar kawalan. Selaras PRD.md §3.5 & AGENT.md §2.3.
 */
import { Mic, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { MicEqualizerStage3D } from '@/scenes/MicEqualizerStage3D';
import { formulaByKod, formulaSteps } from '@/data/bicaraData';
import { cn } from '@/lib/cn';
import type { AudioDataRef } from '@/engines/voice/useVoiceEngine';
import type { BicaraStepKey, VoiceStatus } from '@/types/bicara';

interface BicaraHeroMicProps {
  audioDataRef: AudioDataRef;
  isSpeaking: boolean;
  status: VoiceStatus;
  langkahAktif: BicaraStepKey;
  langkahSelesai: BicaraStepKey[];
  recordingSeconds: number;
  audioUrl: string | null;
  onPilihLangkah: (kod: BicaraStepKey) => void;
  onMula: () => void;
  onHenti: () => void;
  onUlang: () => void;
  onSeterusnya: () => void;
}

/** Saiz imej /assets/bicara_microphone.png */
const MIC_W = 896;
const MIC_H = 1200;

/**
 * Kedudukan lencana huruf B-I-C-A-R-A pada imej mikrofon (dalam %).
 * Diperoleh melalui analisis warna imej — kemas kini jika imej mikrofon ditukar.
 */
const LENCANA_MIKROFON: { kod: BicaraStepKey; x: number; y: number }[] = [
  { kod: 'B1', x: 46.0, y: 34.8 },
  { kod: 'I', x: 45.8, y: 41.6 },
  { kod: 'C', x: 45.5, y: 48.5 },
  { kod: 'A1', x: 45.1, y: 55.4 },
  { kod: 'R', x: 45.5, y: 62.6 },
  { kod: 'A2', x: 45.2, y: 69.6 },
];

/** Saiz kawasan klik lencana (%, relatif kepada imej mikrofon). */
const LENCANA_LEBAR = 19;
const LENCANA_TINGGI = 7;

function formatMasa(saat: number): string {
  const m = Math.floor(saat / 60);
  const s = Math.floor(saat % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function BicaraHeroMic({
  audioDataRef,
  isSpeaking,
  status,
  langkahAktif,
  langkahSelesai,
  recordingSeconds,
  audioUrl,
  onPilihLangkah,
  onMula,
  onHenti,
  onUlang,
  onSeterusnya,
}: BicaraHeroMicProps) {
  const merakam = status === 'merakam';

  return (
    <div className="relative flex flex-col items-center">
      {/* Status masa nyata */}
      <div
        className={cn(
          'mb-3 rounded-full border px-4 py-1 text-xs font-bold uppercase tracking-wider transition-colors',
          merakam
            ? 'border-gold bg-gold/20 text-gold-soft'
            : 'border-white/30 bg-white/10 text-white/80',
        )}
      >
        {merakam
          ? isSpeaking
            ? '● Suara Dikesan · Sedang Merakam'
            : '● Merakam · Sila Bercakap…'
          : 'Sedia — Tekan Mula untuk Merakam'}
        {merakam && <span className="ml-2 tabular-nums">{formatMasa(recordingSeconds)}</span>}
      </div>

      {/* Pentas 3D + mikrofon + lencana B-I-C-A-R-A interaktif */}
      <div className="relative flex h-64 w-full max-w-2xl items-center justify-center">
        <MicEqualizerStage3D audioDataRef={audioDataRef} />

        <div
          className="relative z-10"
          style={{ height: '15rem', aspectRatio: `${MIC_W} / ${MIC_H}` }}
        >
          {/* Aura cahaya */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-opacity"
            style={{
              background: 'radial-gradient(circle, rgba(255,216,77,0.8), transparent 70%)',
              opacity: merakam ? 1 : 0.55,
            }}
          />

          {/* Imej mikrofon */}
          <img
            src="/assets/bicara_microphone.png"
            alt="Mikrofon BICARA"
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)]"
          />

          {/* Kawasan klik mula/henti rakaman (di bawah lencana) */}
          <button
            type="button"
            onClick={merakam ? onHenti : onMula}
            aria-label={merakam ? 'Henti rakaman' : 'Mula rakaman'}
            className="absolute inset-0 z-10 cursor-pointer rounded-full outline-none"
          />

          {merakam && isSpeaking && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-6 z-0 animate-pulse-ring rounded-full border-4 border-gold"
            />
          )}

          {/* 6 lencana huruf pada mikrofon — boleh diklik + berwarna */}
          {LENCANA_MIKROFON.map((l) => {
            const step = formulaByKod[l.kod];
            const aktif = l.kod === langkahAktif;
            const selesai = langkahSelesai.includes(l.kod);
            return (
              <button
                key={l.kod}
                type="button"
                onClick={() => onPilihLangkah(l.kod)}
                title={`${step.huruf} — ${step.nama}`}
                aria-label={`${step.huruf} — ${step.nama}`}
                aria-pressed={aktif}
                style={{
                  left: `${l.x}%`,
                  top: `${l.y}%`,
                  width: `${LENCANA_LEBAR}%`,
                  height: `${LENCANA_TINGGI}%`,
                  transform: 'translate(-50%, -50%)',
                  boxShadow: aktif
                    ? `0 0 0 3px #FFFFFF, 0 0 18px 5px ${step.warna}`
                    : undefined,
                }}
                className={cn(
                  'absolute z-20 flex cursor-pointer items-center justify-center rounded-full border-2 transition-all duration-150',
                  aktif
                    ? 'scale-110 border-white'
                    : 'border-transparent hover:scale-110 hover:border-white/90 hover:bg-white/15',
                )}
              >
                {selesai && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-step-a2 text-[10px] font-bold text-white shadow"
                  >
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 butang kapsul B-I-C-A-R-A — sentiasa BERWARNA mengikut identiti langkah */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {formulaSteps.map((step) => {
          const aktif = step.kod === langkahAktif;
          const selesai = langkahSelesai.includes(step.kod);
          return (
            <button
              key={step.kod}
              type="button"
              onClick={() => onPilihLangkah(step.kod)}
              title={step.nama}
              aria-pressed={aktif}
              style={{
                backgroundColor: step.warna,
                boxShadow: aktif ? `0 0 0 3px #FFFFFF, 0 8px 20px ${step.warna}AA` : undefined,
              }}
              className={cn(
                'flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold text-white transition-all duration-200',
                aktif
                  ? 'scale-110 border-white'
                  : 'border-white/40 opacity-90 hover:scale-105 hover:opacity-100',
              )}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-extrabold"
                style={{ color: step.warna }}
              >
                {step.huruf}
              </span>
              <span className="hidden sm:inline">{step.nama}</span>
              {selesai && <span aria-hidden>✓</span>}
            </button>
          );
        })}
      </div>

      {/* Bar kawalan */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onUlang}
          className="flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
        >
          <RotateCcw size={15} /> Ulang
        </button>
        <button
          type="button"
          onClick={merakam ? onHenti : onMula}
          className="flex items-center gap-1.5 rounded-xl border border-gold bg-gold/90 px-4 py-2 text-xs font-bold text-royal-night transition hover:bg-gold"
        >
          {merakam ? <Pause size={15} /> : <Mic size={15} />}
          {merakam ? 'Henti & Semak' : 'Mula Rakam'}
        </button>
        <button
          type="button"
          onClick={onUlang}
          disabled={!audioUrl}
          className="flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Play size={15} /> Dengar
        </button>
        <button
          type="button"
          onClick={onSeterusnya}
          className="flex items-center gap-1.5 rounded-xl border border-step-a2 bg-step-a2/90 px-4 py-2 text-xs font-bold text-white transition hover:bg-step-a2"
        >
          Langkah Seterusnya <SkipForward size={15} />
        </button>
      </div>
    </div>
  );
}
