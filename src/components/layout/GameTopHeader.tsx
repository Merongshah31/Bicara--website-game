import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Map as MapIcon, Star } from 'lucide-react';
import { useGameStore, jumlahBintang } from '@/store/useGameStore';

/** Bar atas Studio Permainan / Dashboard (gaya poster biru diraja). */
export function GameTopHeader() {
  const pelajar = useGameStore((s) => s.pelajar);
  const bintang = useGameStore((s) => s.bintang);
  const logKeluar = useGameStore((s) => s.logKeluar);
  const navigate = useNavigate();
  const total = jumlahBintang(bintang);

  const keluar = () => {
    logKeluar();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-gradient-to-r from-royal to-royal-mid">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link to="/peta" className="flex items-center gap-2">
            <img src="/assets/bicara_microphone.png" alt="BICARA" className="h-8 w-8 object-contain" />
            <span className="font-display text-xl font-extrabold text-white">BICARA</span>
          </Link>
          <Link
            to="/peta"
            className="hidden items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 sm:flex"
          >
            <MapIcon size={14} /> Peta Pulau
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold/15 px-3 py-1 text-sm font-bold text-gold-soft">
            <Star size={15} className="fill-gold text-gold" />
            {total}
          </div>
          {pelajar && (
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold leading-tight text-white">{pelajar.nama}</p>
              <p className="text-[11px] leading-tight text-white/70">{pelajar.kelas}</p>
            </div>
          )}
          <button
            type="button"
            onClick={keluar}
            className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <LogOut size={14} /> Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
