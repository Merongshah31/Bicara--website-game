/**
 * AudioControlWidget.tsx — Panel Kawalan Muzik Latar & Kesan Bunyi (SFX) boleh laras.
 * Dipaparkan secara global di semua halaman dengan suis hidup/mati, gelangsar kelantangan
 * berasingan (BGM & SFX), serta pilihan mood instrumental (Pulau Ceria / Fokus Tenang).
 */
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Music, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import {
  soundManager,
  type AudioSettings,
  type MoodMuzik,
} from '@/engines/audio/soundManager';
import { cn } from '@/lib/cn';

export function AudioControlWidget() {
  const { pathname } = useLocation();
  const [buka, setBuka] = useState(false);
  const [tetapan, setTetapan] = useState<AudioSettings>(() => soundManager.getSettings());
  const [senyapAuto, setSenyapAuto] = useState(() => soundManager.isPageMuted());

  // Langgan perubahan tetapan audio
  useEffect(() => {
    return soundManager.subscribe(() => {
      setTetapan(soundManager.getSettings());
      setSenyapAuto(soundManager.isPageMuted());
    });
  }, []);

  // Mulakan muzik instrumental pada interaksi pertama pengguna (patuh dasar autoplay pelayar)
  useEffect(() => {
    const mulaPadaKlikPertama = () => {
      if (soundManager.getSettings().bgmEnabled) {
        soundManager.startBgm();
      }
      window.removeEventListener('pointerdown', mulaPadaKlikPertama);
    };
    window.addEventListener('pointerdown', mulaPadaKlikPertama, { passive: true });
    return () => window.removeEventListener('pointerdown', mulaPadaKlikPertama);
  }, []);

  const tukarMood = (mood: MoodMuzik) => {
    soundManager.updateSettings({ mood });
    soundManager.restartBgmIfPlaying();
    soundManager.playSfx('click');
  };

  const semuaSenyap = senyapAuto || (!tetapan.bgmEnabled && !tetapan.sfxEnabled);

  // Paparkan butang kawalan Audio hanya di halaman Dashboard (/peta)
  if (pathname !== '/peta') return null;

  return (
    <div className="fixed right-4 top-[82px] z-40 sm:right-5">
      {/* Butang pil kompak */}
      <button
        type="button"
        onClick={() => {
          soundManager.playSfx('click');
          setBuka((v) => !v);
        }}
        className={cn(
          'flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold shadow-lg backdrop-blur transition hover:scale-105',
          semuaSenyap
            ? 'border-slate-400/70 bg-slate-900/80 text-slate-200'
            : 'border-[#F5B727] bg-[#073B8C]/95 text-white',
        )}
        title={
          senyapAuto
            ? 'Audio dimatikan automatik semasa Ujian Bertutur'
            : 'Tetapan Muzik & Kesan Bunyi'
        }
        aria-label="Tetapan Muzik & Kesan Bunyi"
      >
        {semuaSenyap ? (
          <VolumeX size={15} className="text-slate-300" />
        ) : (
          <Music size={15} className="text-[#FFD84D]" />
        )}
        <span>{senyapAuto ? 'Auto-Senyap' : 'Audio'}</span>
        <SlidersHorizontal size={13} className="opacity-80" />
      </button>

      {/* Popover Pengadun Audio */}
      {buka && (
        <div className="mt-2 w-72 rounded-2xl border-[2.5px] border-[#F5B727] bg-[#EFF6FF] p-4 text-[#0A2558] shadow-2xl">
          <div className="mb-3 flex items-center justify-between border-b border-[#BFDBFE] pb-2">
            <span className="flex items-center gap-1.5 font-display text-sm font-extrabold text-[#073B8C]">
              <Music size={15} className="text-[#0D47A1]" /> Tetapan Audio BICARA
            </span>
            <button
              type="button"
              onClick={() => setBuka(false)}
              className="rounded-lg p-1 text-[#3B598A] hover:bg-[#DBEAFE]"
              aria-label="Tutup panel audio"
            >
              <X size={15} />
            </button>
          </div>

          {senyapAuto && (
            <div className="mb-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-relaxed text-amber-900">
              🔇 Audio dimatikan secara automatik semasa <strong>Ujian Bertutur</strong> supaya
              tidak mengganggu rakaman mikrofon. Muzik akan bersambung semula apabila anda keluar.
            </div>
          )}

          {/* 1. Muzik Latar Instrumental */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">Muzik Instrumental</span>
              <button
                type="button"
                onClick={() => {
                  const next = !tetapan.bgmEnabled;
                  soundManager.updateSettings({ bgmEnabled: next });
                  soundManager.playSfx('click');
                }}
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-[11px] font-extrabold transition',
                  tetapan.bgmEnabled
                    ? 'bg-[#0D47A1] text-[#FFD84D]'
                    : 'bg-[#DBEAFE] text-[#3B598A]',
                )}
              >
                {tetapan.bgmEnabled ? 'Hidup' : 'Senyap'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(tetapan.bgmVolume * 100)}
                disabled={!tetapan.bgmEnabled}
                onChange={(e) =>
                  soundManager.updateSettings({ bgmVolume: Number(e.target.value) / 100 })
                }
                className="h-2 flex-1 cursor-pointer accent-[#0D47A1] disabled:opacity-40"
                aria-label="Kelantangan Muzik Instrumental"
              />
              <span className="w-9 text-right text-[11px] font-bold text-[#3B598A]">
                {Math.round(tetapan.bgmVolume * 100)}%
              </span>
            </div>

            {/* Pilihan Mood Instrumental */}
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {(
                [
                  { id: 'ceria', label: '🏝️ Pulau Ceria' },
                  { id: 'tenang', label: '🎹 Fokus Tenang' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => tukarMood(m.id)}
                  className={cn(
                    'rounded-xl border px-2 py-1.5 text-[11px] font-bold transition',
                    tetapan.mood === m.id
                      ? 'border-[#F5B727] bg-[#FEF9C3] text-[#073B8C]'
                      : 'border-[#BFDBFE] bg-white text-[#3B598A] hover:bg-[#DBEAFE]/60',
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="my-3 h-px bg-[#BFDBFE]" />

          {/* 2. Kesan Bunyi (SFX) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">Kesan Bunyi (SFX)</span>
              <button
                type="button"
                onClick={() => {
                  const next = !tetapan.sfxEnabled;
                  soundManager.updateSettings({ sfxEnabled: next });
                  if (next) soundManager.playSfx('click');
                }}
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-[11px] font-extrabold transition',
                  tetapan.sfxEnabled
                    ? 'bg-[#0D47A1] text-[#FFD84D]'
                    : 'bg-[#DBEAFE] text-[#3B598A]',
                )}
              >
                {tetapan.sfxEnabled ? 'Hidup' : 'Senyap'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(tetapan.sfxVolume * 100)}
                disabled={!tetapan.sfxEnabled}
                onChange={(e) =>
                  soundManager.updateSettings({ sfxVolume: Number(e.target.value) / 100 })
                }
                className="h-2 flex-1 cursor-pointer accent-[#F5B727] disabled:opacity-40"
                aria-label="Kelantangan Kesan Bunyi"
              />
              <span className="w-9 text-right text-[11px] font-bold text-[#3B598A]">
                {Math.round(tetapan.sfxVolume * 100)}%
              </span>
            </div>

            <button
              type="button"
              disabled={!tetapan.sfxEnabled}
              onClick={() => soundManager.playSfx('correct')}
              className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-white py-1.5 text-xs font-bold text-[#073B8C] transition hover:bg-[#FEF9C3] disabled:opacity-40"
            >
              <Volume2 size={14} className="text-[#0D47A1]" /> Uji Kesan Bunyi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
