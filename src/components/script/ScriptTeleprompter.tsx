/**
 * ScriptTeleprompter.tsx — Panel Transkrip Suara Langsung mengikut langkah B-I-C-A-R-A.
 * Memaparkan HANYA teks transkrip daripada suara pelajar (ms-MY), menyokong suntingan
 * manual apabila tidak merakam, serta butang kawalan Padam / Salin / Dengar Semula.
 */
import { useState } from 'react';
import { Check, Copy, Mic, Trash2, Volume2 } from 'lucide-react';
import { formulaByKod, URUTAN_LANGKAH } from '@/data/bicaraData';
import { cn } from '@/lib/cn';
import type { BicaraStepKey } from '@/types/bicara';

interface ScriptTeleprompterProps {
  soalan: string;
  kodAktif: BicaraStepKey;
  /** Teks transkrip muktamad bagi langkah semasa (boleh disunting). */
  transkrip: string;
  /** Teks sementara (interim) semasa pengguna sedang bercakap. */
  transkripInterim?: string;
  sedangMerakam: boolean;
  suaraDikesan: boolean;
  adaAudio: boolean;
  langkahSelesai: BicaraStepKey[];
  onUbahTranskrip: (teks: string) => void;
  onPadam: () => void;
  onDengarSemula: () => void;
  onPilihLangkah: (kod: BicaraStepKey) => void;
}

export function ScriptTeleprompter({
  soalan,
  kodAktif,
  transkrip,
  transkripInterim = '',
  sedangMerakam,
  suaraDikesan,
  adaAudio,
  langkahSelesai,
  onUbahTranskrip,
  onPadam,
  onDengarSemula,
  onPilihLangkah,
}: ScriptTeleprompterProps) {
  const [disalin, setDisalin] = useState(false);
  const step = formulaByKod[kodAktif];

  const teksPenuh = [transkrip, transkripInterim].filter(Boolean).join(' ').trim();
  const bilPerkataan = teksPenuh ? teksPenuh.split(/\s+/).filter(Boolean).length : 0;

  const salinTeks = async () => {
    if (!teksPenuh) return;
    try {
      await navigator.clipboard.writeText(teksPenuh);
      setDisalin(true);
      window.setTimeout(() => setDisalin(false), 1800);
    } catch {
      // Abaikan jika pelayar menyekat clipboard
    }
  };

  return (
    <div className="rounded-2xl border-2 border-gold-frame bg-gradient-to-br from-script-panel to-script-panel-2 p-4 shadow-2xl">
      {/* Pengepala langkah & pemilih B-I-C-A-R-A */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-extrabold text-white"
            style={{ backgroundColor: step?.warna }}
          >
            {step?.huruf}
          </span>
          <span className="text-sm font-bold text-gold-frame">{step?.nama}</span>
          {sedangMerakam && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  suaraDikesan ? 'animate-ping bg-[#6BE385]' : 'bg-[#FFD426]',
                )}
              />
              {suaraDikesan ? 'Suara Dikesan…' : 'Mendengar…'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {URUTAN_LANGKAH.map((kod) => {
            const selesai = langkahSelesai.includes(kod);
            const aktif = kod === kodAktif;
            return (
              <button
                key={kod}
                type="button"
                onClick={() => onPilihLangkah(kod)}
                className={cn(
                  'h-6 w-6 rounded-md text-[11px] font-bold transition',
                  aktif
                    ? 'text-white ring-2 ring-gold-frame'
                    : selesai
                      ? 'bg-step-a2/80 text-white'
                      : 'bg-white/15 text-white/60 hover:bg-white/25',
                )}
                style={aktif ? { backgroundColor: formulaByKod[kod].warna } : undefined}
                title={formulaByKod[kod].nama}
              >
                {formulaByKod[kod].huruf}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mb-2.5 text-[11px] italic text-white/75">{soalan}</p>

      {/* Kotak Transkrip Suara Pelajar (Hanya teks suara pengguna + boleh disunting) */}
      <div className="studio-scroll relative min-h-[112px] max-h-44 overflow-y-auto rounded-xl bg-white px-4 py-3 text-[15px] leading-relaxed text-ink shadow-inner">
        {sedangMerakam ? (
          teksPenuh ? (
            <p className="whitespace-pre-wrap text-ink">
              <span>{transkrip}</span>
              {transkrip && transkripInterim ? ' ' : ''}
              {transkripInterim && (
                <span className="italic text-ink-soft/75">{transkripInterim}</span>
              )}
            </p>
          ) : (
            <div className="flex h-20 items-center justify-center gap-2 text-sm italic text-ink-soft/70">
              <Mic size={16} className="animate-pulse text-[#E63946]" />
              <span>Mula bercakap sekarang… transkrip suara anda akan muncul di sini.</span>
            </div>
          )
        ) : (
          <textarea
            value={transkrip}
            onChange={(e) => onUbahTranskrip(e.target.value)}
            rows={3}
            placeholder="Tekan butang mikrofon dan mula bercakap… Transkrip suara anda akan muncul di sini (anda juga boleh menyunting ejaan selepas merakam)."
            className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink placeholder:italic placeholder:text-ink-soft/60 focus:outline-none"
          />
        )}
      </div>

      {/* Bar Kawalan Transkrip: Padam / Salin / Dengar Semula */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPadam}
            disabled={!teksPenuh && !adaAudio}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-300/50 bg-red-500/15 px-3.5 py-1.5 text-xs font-bold text-red-100 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={13} /> Padam
          </button>

          <button
            type="button"
            onClick={() => void salinTeks()}
            disabled={!teksPenuh}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold-frame/60 bg-gold-frame/15 px-3.5 py-1.5 text-xs font-bold text-gold-frame transition hover:bg-gold-frame/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {disalin ? <Check size={13} /> : <Copy size={13} />}
            {disalin ? 'Disalin!' : 'Salin'}
          </button>

          <button
            type="button"
            onClick={onDengarSemula}
            disabled={!adaAudio}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/50 bg-sky-400/15 px-3.5 py-1.5 text-xs font-bold text-sky-100 transition hover:bg-sky-400/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Volume2 size={13} /> Dengar Semula
          </button>
        </div>

        <span className="text-[11px] font-semibold text-white/70">
          {bilPerkataan} patah perkataan
        </span>
      </div>
    </div>
  );
}
