import { Star } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/cn';
import type { Bintang } from '@/types/bicara';

interface StarRatingProps {
  bintang: Bintang;
  saiz?: number;
  className?: string;
  beranimasi?: boolean;
}

/** Paparan penarafan bintang (0-3) dengan animasi spring lembut. */
export function StarRating({ bintang, saiz = 22, className, beranimasi = true }: StarRatingProps) {
  const reduce = useReducedMotion();
  const hidup = beranimasi && !reduce;

  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={`${bintang} daripada 3 bintang`}>
      {[1, 2, 3].map((n) => {
        const dipenuhi = n <= bintang;
        return (
          <motion.span
            key={n}
            initial={hidup ? { scale: 0.4, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={hidup ? { delay: n * 0.12, type: 'spring', stiffness: 320, damping: 18 } : { duration: 0 }}
          >
            <Star
              size={saiz}
              className={cn(
                'transition-colors',
                dipenuhi ? 'fill-gold text-gold' : 'fill-transparent text-ink-soft/40',
              )}
              strokeWidth={dipenuhi ? 1.5 : 2}
            />
          </motion.span>
        );
      })}
    </div>
  );
}
