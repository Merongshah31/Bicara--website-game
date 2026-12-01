/**
 * PulauTowns.tsx — Penempatan manusia: perkampungan (T3), pekan & jeti bandar
 * permainan, kapal layar, dan Istana Juara. Vektor prosedural + animasi 2D.
 */
import { motion } from 'framer-motion';
import { MenaraJam, PokokPalma, RumahComel } from './artPieces';

/** Perkampungan tradisional (Timur Laut — T3). */
export function Kampung() {
  return (
    <g>
      <RumahComel x={950} y={262} bumbung="#C74332" s={0.98} />
      <RumahComel x={1015} y={244} bumbung="#D96B2B" s={0.92} />
      <RumahComel x={985} y={302} bumbung="#3A78B8" s={0.86} />
      <RumahComel x={1065} y={278} bumbung="#C74332" s={0.9} />
      <PokokPalma x={1095} y={240} s={0.85} />
    </g>
  );
}

/** Pekan / Bandar Permainan (Barat Daya). */
export function Pekan() {
  return (
    <g>
      <RumahComel x={245} y={610} bumbung="#3A78B8" s={1.05} />
      <RumahComel x={310} y={585} bumbung="#D94B38" s={1.15} />
      <RumahComel x={378} y={600} bumbung="#D94B38" s={1.2} />
      <RumahComel x={440} y={628} bumbung="#C96B28" s={1.0} />
      <RumahComel x={330} y={648} bumbung="#C74332" s={0.95} />
      <MenaraJam x={405} y={548} s={1.05} />
    </g>
  );
}

/** Jeti kayu ke teluk (Pelabuhan Dagang — T5). */
export function Jeti() {
  return (
    <g transform="translate(205, 712) rotate(28)">
      <rect x="-52" y="-13" width="104" height="26" rx="4" fill="#9C6432" stroke="#5A3416" strokeWidth="2.5" />
      {[-36, -18, 0, 18, 36].map((px) => (
        <line key={px} x1={px} y1="-12" x2={px} y2="12" stroke="#6B3F1B" strokeWidth="2.2" />
      ))}
      <rect x="-54" y="-18" width="108" height="5" rx="2.5" fill="#7D4A20" stroke="#4D2B10" strokeWidth="1.5" />
    </g>
  );
}

/** Kapal layar kecil berayun lembut di teluk barat daya. */
export function KapalLayar() {
  return (
    <g transform="translate(150, 768)">
      <motion.g
        animate={{ y: [0, -7, 0], rotate: [-2.5, 2.5, -2.5] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        <ellipse cx="0" cy="24" rx="46" ry="8" fill="#0B3E63" opacity="0.35" />
        <path d="M-42 0 L42 0 L30 22 L-30 22 Z" fill="#8C4E22" stroke="#4D2910" strokeWidth="2" strokeLinejoin="round" />
        <line x1="0" y1="0" x2="0" y2="-66" stroke="#5C3112" strokeWidth="3.5" />
        <line x1="22" y1="2" x2="22" y2="-48" stroke="#5C3112" strokeWidth="3" />
        <path d="M2 -60 Q36 -42 32 -12 L2 -12 Z" fill="#FFFDF7" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M-2 -52 Q-28 -36 -24 -12 L-2 -12 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M22 -46 Q44 -36 40 -14 L22 -14 Z" fill="#FFFDF7" stroke="#CBD5E1" strokeWidth="1.3" />
        <path d="M0 -66 L18 -60 L0 -54 Z" fill="#E63946" stroke="#8C1D24" strokeWidth="1.3" />
      </motion.g>
    </g>
  );
}

/** Istana Juara (Castle di tengah pulau). */
export function Istana() {
  return (
    <g transform="translate(700, 600)">
      <ellipse cx="0" cy="52" rx="96" ry="21" fill="#2E5E1E" opacity="0.32" />
      {/* Tembok utama */}
      <rect x="-66" y="-4" width="132" height="54" rx="4" fill="#E8DFCE" stroke="#5E4A36" strokeWidth="2.5" />
      {[-66, -44, -22, 0, 22, 44].map((bx) => (
        <rect key={bx} x={bx} y="-12" width="14" height="10" fill="#E8DFCE" stroke="#5E4A36" strokeWidth="2" />
      ))}
      {/* Menara kiri */}
      <rect x="-80" y="-38" width="34" height="88" fill="#DDD2BF" stroke="#5E4A36" strokeWidth="2.5" />
      <polygon points="-85,-38 -63,-86 -41,-38" fill="#D94B38" stroke="#5E4A36" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Menara kanan */}
      <rect x="46" y="-38" width="34" height="88" fill="#DDD2BF" stroke="#5E4A36" strokeWidth="2.5" />
      <polygon points="41,-38 63,-86 85,-38" fill="#D94B38" stroke="#5E4A36" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Menara tengah tertinggi */}
      <rect x="-25" y="-68" width="50" height="118" fill="#F2EAD9" stroke="#5E4A36" strokeWidth="2.5" />
      <polygon points="-31,-68 0,-124 31,-68" fill="#D94B38" stroke="#5E4A36" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Pintu gerbang & tingkap */}
      <path d="M-18 50 L-18 18 A18 18 0 0 1 18 18 L18 50 Z" fill="#6E4422" stroke="#472A13" strokeWidth="2.5" />
      <rect x="-56" y="14" width="12" height="16" rx="3" fill="#6E4422" stroke="#472A13" strokeWidth="2" />
      <rect x="44" y="14" width="12" height="16" rx="3" fill="#6E4422" stroke="#472A13" strokeWidth="2" />
      {/* Panji merah berkibar */}
      <motion.path
        d="M0 -124 L0 -146 L22 -139 L0 -132"
        fill="#E63946"
        stroke="#8C1D24"
        strokeWidth="1.5"
        animate={{ skewX: [-6, 7, -6] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </g>
  );
}
