/**
 * FloatingAvatarUnit.tsx — Kad avatar terapung 2D gaya poster BICARA.
 * Aura radial + watak lutsinar + reben gradien berkilat + lencana bulat 3D.
 * 4 keadaan animasi: idle, activeStep, speaking, completed (DEVELOPMENT.md §4.3).
 */
import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { formulaByKod } from '@/data/bicaraData';
import { cn } from '@/lib/cn';
import type { BicaraStepKey } from '@/types/bicara';

interface FloatingAvatarUnitProps {
  kod: BicaraStepKey;
  isActive?: boolean;
  isSpeaking?: boolean;
  isCompleted?: boolean;
  onSelect?: () => void;
  index?: number;
  saiz?: 'sm' | 'md';
}

export function FloatingAvatarUnit({
  kod,
  isActive = false,
  isSpeaking = false,
  isCompleted = false,
  onSelect,
  index = 0,
  saiz = 'md',
}: FloatingAvatarUnitProps) {
  const reduce = useReducedMotion();
  const step = formulaByKod[kod];
  const warna = step?.warna ?? '#3A2412';
  const huruf = step?.huruf ?? '?';
  const nama = step?.nama ?? kod;
  const avatar = step?.avatar ?? '';

  const bercakap = isActive && isSpeaking;

  return (
    <motion.div
      animate={reduce ? undefined : { y: [0, -5, 0] }}
      transition={
        reduce
          ? undefined
          : { repeat: Infinity, duration: 3.2, ease: 'easeInOut', delay: index * 0.18 }
      }
      className={cn('relative flex flex-col items-center', saiz === 'sm' ? 'w-28' : 'w-36')}
    >
      <motion.button
        type="button"
        onClick={onSelect}
        whileHover={reduce ? undefined : { scale: 1.03 }}
        animate={
          reduce
            ? undefined
            : bercakap
              ? { scale: [1.0, 1.05, 1.0], transition: { repeat: Infinity, duration: 0.5 } }
              : { scale: isActive ? 1.04 : 1 }
        }
        className={cn(
          'group relative flex w-full flex-col items-center rounded-2xl px-2 pb-2 pt-3 text-center outline-none transition-shadow',
          isActive ? 'shadow-[0_0_0_3px_rgba(255,212,38,0.9)]' : 'shadow-none',
        )}
        style={{
          background: `radial-gradient(circle at 50% 30%, ${warna}22, transparent 68%)`,
        }}
        aria-label={`${huruf} — ${nama}`}
      >
        {/* Aura radial belakang */}
        <span
          aria-hidden
          className="pointer-events-none absolute top-2 h-20 w-20 rounded-full blur-xl"
          style={{ backgroundColor: `${warna}55`, opacity: bercakap ? 0.95 : 0.5 }}
        />

        {/* Watak lutsinar */}
        <span className="relative z-10 flex h-24 items-end justify-center">
          {avatar ? (
            <img
              src={avatar}
              alt={`Maskot ${nama}`}
              draggable={false}
              className="h-24 w-auto select-none object-contain drop-shadow-[0_8px_10px_rgba(4,31,77,0.45)]"
            />
          ) : (
            <span className="text-4xl">{huruf}</span>
          )}
          {bercakap && (
            <span
              aria-hidden
              className="absolute inset-0 m-auto h-20 w-20 animate-pulse-ring rounded-full border-2"
              style={{ borderColor: '#FFD426' }}
            />
          )}
        </span>

        {/* Reben pengepala gradien berkilat */}
        <span
          className="relative z-20 -mt-2 w-full overflow-hidden rounded-t-2xl border-b-2 px-2 py-1.5"
          style={{
            background: `linear-gradient(135deg, ${warna}, ${warna}CC)`,
            borderColor: '#FFFFFF33',
          }}
        >
          <span className="ribbon-shine pointer-events-none absolute inset-0" aria-hidden />
          <span className="relative flex items-center justify-center gap-1 text-[11px] font-bold uppercase tracking-wide text-white">
            {nama}
          </span>
        </span>

        {/* Kad penerangan putih */}
        <span className="relative z-10 w-full rounded-b-xl border border-black/5 bg-white/95 px-2 py-1 text-[10px] font-medium text-ink-soft">
          {bercakap ? '● SEDANG BERTUTUR' : isActive ? 'AKTIF' : `Langkah ${huruf}`}
        </span>

        {/* Lencana huruf bulat 3D */}
        <span
          className="absolute -left-1 -top-1 z-30 flex items-center justify-center rounded-full border-2 border-white text-base font-extrabold text-white shadow-md"
          style={{
            width: 40,
            height: 40,
            background: `radial-gradient(circle at 35% 30%, #ffffffaa, ${warna} 60%)`,
          }}
        >
          {huruf}
        </span>

        {/* Lencana selesai */}
        {isCompleted && (
          <motion.span
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 16 }}
            className="absolute -right-1 -top-1 z-30 flex h-7 w-7 items-center justify-center rounded-full bg-step-a2 text-white shadow-md ring-2 ring-white"
            title="Selesai"
          >
            <Check size={16} strokeWidth={3} />
          </motion.span>
        )}
      </motion.button>
    </motion.div>
  );
}
