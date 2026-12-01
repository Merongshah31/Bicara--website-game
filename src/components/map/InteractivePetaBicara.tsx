/**
 * InteractivePetaBicara.tsx — Peta Pulau BICARA Interaktif yang sepadan 100%
 * dengan reka bentuk FigCraft (03 - Peta BICARA), dilengkapi zum/sorot lancar,
 * animasi awan & kilauan air 2D, serta kad pin perkamen interaktif.
 */
import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { PulauBicaraVectorArt } from './PulauBicaraVectorArt';
import { cn } from '@/lib/cn';

export type StatusPin = 'permainan' | 'selesai' | 'aktif' | 'terbuka' | 'terkunci' | 'istana';

export interface FigcraftMapPin {
  id: string;
  kod: string;
  tajuk: string;
  subtajuk: string;
  status: StatusPin;
  /** Kedudukan peratus tepat pada kanvas 1440×900 (mengikut FigCraft) */
  xPercent: number;
  yPercent: number;
  temaId?: string;
  jenis: 'bandar' | 'tema' | 'istana';
}

interface Props {
  pins: FigcraftMapPin[];
  aktifId?: string;
  onPilih: (pin: FigcraftMapPin) => void;
}

export function InteractivePetaBicara({ pins, aktifId, onPilih }: Props) {
  const [skala, setSkala] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [sedangSeret, setSedangSeret] = useState(false);
  const seretMula = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  const zum = (delta: number) => {
    setSkala((s) => {
      const baru = Math.min(1.85, Math.max(1, Number((s + delta).toFixed(2))));
      if (baru === 1) setOffset({ x: 0, y: 0 });
      return baru;
    });
  };

  const resetPandangan = () => {
    setSkala(1);
    setOffset({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (skala <= 1) return;
    setSedangSeret(true);
    seretMula.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sedangSeret) return;
    const maxPanX = (skala - 1) * 320;
    const maxPanY = (skala - 1) * 200;
    const nx = Math.max(-maxPanX, Math.min(maxPanX, seretMula.current.ox + (e.clientX - seretMula.current.x)));
    const ny = Math.max(-maxPanY, Math.min(maxPanY, seretMula.current.oy + (e.clientY - seretMula.current.y)));
    setOffset({ x: nx, y: ny });
  };

  const onPointerUp = () => setSedangSeret(false);

  return (
    <div
      className={cn(
        'relative h-full w-full overflow-hidden select-none bg-[#1478B8]',
        skala > 1 ? (sedangSeret ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default',
      )}
      onWheel={(e) => {
        if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
          zum(e.deltaY < 0 ? 0.15 : -0.15);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Lapisan Peta Boleh Zum & Sorot */}
      <motion.div
        className="relative h-full w-full"
        animate={{ scale: skala, x: offset.x, y: offset.y }}
        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
      >
        {/* Ilustrasi Vektor Peta Pulau 100% Kod (Tanpa Fail Gambar JPG) */}
        <PulauBicaraVectorArt />

        {/* Animasi 2D lembut: awan lutsinar & kilauan air lautan */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-[10%] h-14 w-44 rounded-full bg-white/25 blur-xl"
          animate={{ x: ['0%', '920%'] }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -left-32 top-[58%] h-12 w-36 rounded-full bg-white/20 blur-xl"
          animate={{ x: ['0%', '960%'] }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear', delay: 12 }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_86%,rgba(255,255,255,0.18),transparent_22%),radial-gradient(circle_at_88%_34%,rgba(255,255,255,0.15),transparent_20%)]"
          animate={{ opacity: [0.45, 0.9, 0.45] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Pin Lokasi Gaya FigCraft (Kad Perkamen / Merah Aktif / Ungu Istana) */}
        {pins.map((pin) => (
          <FigcraftPinCard
            key={pin.id}
            pin={pin}
            dipilih={aktifId === pin.id}
            onPilih={onPilih}
          />
        ))}
      </motion.div>

      {/* Kawalan Zum Interaktif padat di penjuru kiri bawah atas tip */}
      <div className="absolute bottom-20 left-5 z-20 flex items-center gap-1.5 rounded-2xl border-2 border-[#8B5A2B] bg-[#FDF4DC]/95 p-1.5 shadow-lg backdrop-blur">
        <button
          type="button"
          onClick={() => zum(0.2)}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFFDF7] text-[#3A2412] transition hover:bg-[#F5E2B8]"
          title="Zum Masuk"
          aria-label="Zum Masuk"
        >
          <ZoomIn size={16} />
        </button>
        <button
          type="button"
          onClick={() => zum(-0.2)}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFFDF7] text-[#3A2412] transition hover:bg-[#F5E2B8]"
          title="Zum Keluar"
          aria-label="Zum Keluar"
        >
          <ZoomOut size={16} />
        </button>
        <button
          type="button"
          onClick={resetPandangan}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2E8B3C] text-white transition hover:bg-[#236E2E]"
          title="Set Semula Peta"
          aria-label="Set Semula Peta"
        >
          <RotateCcw size={15} />
        </button>
        <span className="px-1.5 text-[11px] font-bold text-[#6B4E35]">
          {Math.round(skala * 100)}%
        </span>
      </div>
    </div>
  );
}

function FigcraftPinCard({
  pin,
  dipilih,
  onPilih,
}: {
  pin: FigcraftMapPin;
  dipilih: boolean;
  onPilih: (pin: FigcraftMapPin) => void;
}) {
  const isAktif = pin.status === 'aktif';
  const isIstana = pin.status === 'istana';
  const isTerkunci = pin.status === 'terkunci';
  const isSelesai = pin.status === 'selesai' || pin.status === 'permainan';

  const cardStyle = isAktif
    ? 'border-[#F5B727] bg-[#D94B38] text-white shadow-[0_10px_24px_rgba(217,75,56,0.45)]'
    : isIstana
      ? 'border-[#F5B727] bg-[#5B2C9E] text-white shadow-[0_10px_24px_rgba(91,44,158,0.45)]'
      : isSelesai
        ? 'border-[#2E8B3C] bg-[#FFFDF7]/95 text-[#3A2412] shadow-[0_8px_20px_rgba(58,36,18,0.28)]'
        : pin.status === 'terbuka'
          ? 'border-[#F5B727] bg-[#FFFDF7]/95 text-[#3A2412] shadow-[0_8px_20px_rgba(58,36,18,0.28)]'
          : 'border-[#94A3B8] bg-[#F1F5F9]/90 text-[#475569] shadow-[0_6px_16px_rgba(15,23,42,0.22)]';

  const badgeStyle = isAktif
    ? 'bg-[#F5B727] text-white ring-2 ring-white/80'
    : isIstana
      ? 'bg-[#F5B727] text-[#3A2412]'
      : isSelesai
        ? 'bg-[#2E8B3C] text-white'
        : pin.status === 'terbuka'
          ? 'bg-[#F5A623] text-white'
          : 'bg-[#8C96A5] text-white';

  const subStyle = isAktif
    ? 'text-[#FFF4CC]'
    : isIstana
      ? 'text-[#E9D8FD]'
      : isSelesai
        ? 'text-[#D48810]'
        : pin.status === 'terbuka'
          ? 'text-[#C77D0A]'
          : 'text-[#64748B]';

  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onPilih(pin);
      }}
      whileHover={{ scale: 1.07, y: -4 }}
      whileTap={{ scale: 0.97 }}
      animate={isAktif ? { y: [0, -4, 0] } : undefined}
      transition={
        isAktif
          ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
          : { type: 'spring', stiffness: 320, damping: 22 }
      }
      style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
      className={cn(
        'group absolute z-10 flex items-center gap-2.5 rounded-2xl border-[2.5px] px-3 py-2 text-left transition-shadow',
        cardStyle,
        dipilih && 'ring-4 ring-[#FFD426]/80',
      )}
      aria-label={`${pin.kod} ${pin.tajuk}`}
    >
      {/* Gelang denyutan untuk stesen aktif */}
      {isAktif && (
        <span className="pointer-events-none absolute -inset-1.5 animate-ping rounded-2xl border-2 border-[#FFD426]/60 opacity-40" />
      )}

      {/* Lencana Bulat Kod */}
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold shadow-sm',
          badgeStyle,
        )}
      >
        {pin.jenis === 'bandar' ? (
          <Play size={16} className="ml-0.5 fill-current" />
        ) : isTerkunci ? (
          <span className="flex items-center gap-0.5 text-xs">
            {pin.kod}
          </span>
        ) : (
          pin.kod
        )}
      </span>

      {/* Tajuk & Status */}
      <span className="flex max-w-[185px] flex-col leading-tight">
        <span className="flex items-center gap-1 text-[13px] font-extrabold leading-snug">
          <span>{pin.tajuk}</span>
          {isTerkunci && <Lock size={11} className="shrink-0 opacity-70" />}
        </span>
        <span className={cn('mt-0.5 text-[11px] font-bold', subStyle)}>{pin.subtajuk}</span>
      </span>
    </motion.button>
  );
}
