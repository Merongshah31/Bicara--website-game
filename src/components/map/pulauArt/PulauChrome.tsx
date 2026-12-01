/**
 * PulauChrome.tsx — Hiasan peta: lautan berombak beranimasi, kompas klasik,
 * dan kotak petunjuk (legenda) gaya perkamen. Vektor prosedural.
 */
import { motion } from 'framer-motion';

/* ============================================================
   Lautan tropika
   ============================================================ */
export function Lautan() {
  return (
    <g>
      <rect width="1440" height="900" fill="url(#oceanGrad)" />

      {/* Garisan ombak beranimasi halus */}
      <motion.g
        stroke="#7BD3F7"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
        animate={{ x: [-9, 9, -9] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M40 120 Q70 112 100 120 T160 120" />
        <path d="M1260 190 Q1290 182 1320 190 T1380 190" />
        <path d="M26 460 Q56 452 86 460 T146 460" />
        <path d="M1310 520 Q1340 512 1370 520 T1420 520" />
        <path d="M290 858 Q320 850 350 858 T410 858" />
        <path d="M980 862 Q1010 854 1040 862 T1100 862" />
        <path d="M700 80 Q730 72 760 80 T820 80" />
      </motion.g>

      {/* Buih pantai cetek berdenyut */}
      <motion.path
        d="M 190 430 C 168 310, 270 214, 412 194 C 528 178, 604 132, 724 142 C 842 152, 904 122, 1004 142 C 1122 166, 1244 184, 1312 264 C 1378 342, 1352 428, 1330 498 C 1308 566, 1322 632, 1250 682 C 1178 732, 1080 742, 1000 772 C 918 802, 872 840, 772 830 C 672 820, 626 788, 536 794 C 436 800, 376 832, 286 792 C 196 752, 128 700, 120 610 C 112 520, 152 482, 152 452 C 152 438, 200 456, 190 430 Z"
        fill="none"
        stroke="#8FE1FA"
        strokeWidth="26"
        strokeLinejoin="round"
        opacity="0.3"
        animate={{ scale: [1, 1.012, 1], opacity: [0.3, 0.42, 0.3] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
    </g>
  );
}

/* ============================================================
   Kompas klasik
   ============================================================ */
export function Kompas() {
  return (
    <g transform="translate(1158, 172) scale(0.92)">
      <circle cx="0" cy="0" r="54" fill="#FDF4DC" fillOpacity="0.9" stroke="#3A2412" strokeWidth="3.5" />
      <circle cx="0" cy="0" r="44" fill="none" stroke="#8B5A2B" strokeWidth="1.6" strokeDasharray="4 5" />
      <polygon points="0,-56 11,-11 0,0 -11,-11" fill="#D94B38" stroke="#3A2412" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="0,56 11,11 0,0 -11,11" fill="#3A2412" />
      <polygon points="56,0 11,11 0,0 11,-11" fill="#8B5A2B" stroke="#3A2412" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="-56,0 -11,11 0,0 -11,-11" fill="#C5A67B" stroke="#3A2412" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="0" cy="0" r="6.5" fill="#F5B727" stroke="#3A2412" strokeWidth="1.6" />
      <text x="0" y="-64" textAnchor="middle" fill="#3A2412" fontSize="17" fontWeight="900">
        U
      </text>
      <text x="0" y="78" textAnchor="middle" fill="#3A2412" fontSize="17" fontWeight="900">
        S
      </text>
      <text x="72" y="6" textAnchor="middle" fill="#3A2412" fontSize="17" fontWeight="900">
        T
      </text>
      <text x="-72" y="6" textAnchor="middle" fill="#3A2412" fontSize="17" fontWeight="900">
        B
      </text>
    </g>
  );
}
