/**
 * AvatarIntroGrid.tsx — Grid pengenalan 6 wira formula BICARA.
 * Selaras PRD.md §2 & §3.5.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { formulaSteps } from '@/data/bicaraData';
import { cn } from '@/lib/cn';

interface AvatarIntroGridProps {
  className?: string;
  saiz?: 'sm' | 'md';
}

export function AvatarIntroGrid({ className, saiz = 'md' }: AvatarIntroGridProps) {
  const reduce = useReducedMotion();

  return (
    <div className={cn('grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6', className)}>
      {formulaSteps.map((step, index) => (
        <motion.div
          key={step.kod}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: index * 0.08, duration: 0.4 }}
          className="flex flex-col items-center rounded-2xl border border-parchment-border bg-parchment-card p-3 text-center shadow-sm"
        >
          <div
            className="relative mb-2 flex h-20 w-20 items-center justify-center rounded-full"
            style={{ background: `radial-gradient(circle at 50% 35%, ${step.warna}33, transparent 70%)` }}
          >
            <img
              src={step.avatar}
              alt={step.nama}
              draggable={false}
              className={cn('object-contain', saiz === 'sm' ? 'h-14' : 'h-16')}
            />
            <span
              className="absolute -left-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold text-white shadow"
              style={{ backgroundColor: step.warna }}
            >
              {step.huruf}
            </span>
          </div>
          <p className="font-display text-sm font-bold text-ink">{step.nama}</p>
          <p className="mt-1 text-[11px] leading-snug text-ink-soft">{step.frasaBantu[0]}</p>
        </motion.div>
      ))}
    </div>
  );
}
