/**
 * PulauBicaraVectorArt.tsx — Peta Pulau BICARA bergaya ilustrasi peta pulau
 * kartun (BUKAN gambar). Dibina 100% dengan kod SVG + animasi 2D (Framer Motion).
 * Komposisi 1440×900: lautan berombak, pantai pasir, pergunungan bersalji,
 * hutan rimba padat, sungai & jambatan kayu, perkampungan, tasik biru,
 * gurun berketak, pekan & jeti dengan kapal layar, Istana Juara, kompas dan
 * kotak petunjuk peta.
 */
import {
  Gurun,
  Hutan,
  Jambatan,
  Pergunungan,
  PokokSerak,
  PulauKecil,
  Sungai,
  Tasik,
} from './pulauArt/PulauScenery';
import { Istana, Jeti, Kampung, KapalLayar, Pekan } from './pulauArt/PulauTowns';
import { Kompas, Lautan } from './pulauArt/PulauChrome';

const PULAU_D =
  'M 190 430 C 168 310, 270 214, 412 194 C 528 178, 604 132, 724 142 ' +
  'C 842 152, 904 122, 1004 142 C 1122 166, 1244 184, 1312 264 ' +
  'C 1378 342, 1352 428, 1330 498 C 1308 566, 1322 632, 1250 682 ' +
  'C 1178 732, 1080 742, 1000 772 C 918 802, 872 840, 772 830 ' +
  'C 672 820, 626 788, 536 794 C 436 800, 376 832, 286 792 ' +
  'C 196 752, 128 700, 120 610 C 112 520, 152 482, 152 452 ' +
  'C 152 438, 200 456, 190 430 Z';

const JALAN_D =
  'M 340 380 C 410 320 480 285 545 262 ' +
  'M 815 250 C 870 245 915 252 948 270 ' +
  'M 1040 310 C 1100 340 1150 375 1180 415 ' +
  'M 1215 490 C 1180 540 1140 570 1100 600 ' +
  'M 895 630 C 830 620 770 612 725 606 ' +
  'M 660 612 C 585 612 490 604 405 604 ' +
  'M 250 645 C 225 672 208 695 198 715';

export function PulauBicaraVectorArt() {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-label="Ilustrasi Peta Pulau BICARA"
    >
      <defs>
        <linearGradient id="oceanGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1279BD" />
          <stop offset="50%" stopColor="#1B8FD4" />
          <stop offset="100%" stopColor="#0E69A8" />
        </linearGradient>
        <linearGradient id="grassGrad" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#72BF3F" />
          <stop offset="45%" stopColor="#89CF4A" />
          <stop offset="100%" stopColor="#6BB839" />
        </linearGradient>
        <linearGradient id="sandGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5DC9B" />
          <stop offset="100%" stopColor="#DFBA6A" />
        </linearGradient>
        <linearGradient id="desertGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4DA8E" />
          <stop offset="100%" stopColor="#E3BC66" />
        </linearGradient>
        <linearGradient id="riverGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3BC1F2" />
          <stop offset="100%" stopColor="#1D90D9" />
        </linearGradient>
        <filter id="islandShadow" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#073A63" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* 1. Lautan berombak */}
      <Lautan />

      {/* 2. Tapak pasir pantai pulau utama */}
      <path
        d={PULAU_D}
        fill="url(#sandGrad)"
        stroke="#8C6230"
        strokeWidth="4.5"
        strokeLinejoin="round"
        filter="url(#islandShadow)"
      />

      {/* 3. Daratan rumput hijau (inset ke dalam jalur pasir) */}
      <g transform="translate(740 480) scale(0.945) translate(-740 -480)">
        <path d={PULAU_D} fill="url(#grassGrad)" stroke="#4D8A28" strokeWidth="3" strokeLinejoin="round" />
      </g>

      {/* 4. Pulau kecil di selatan */}
      <PulauKecil />

      {/* 5. Rupa bumi */}
      <Gurun />
      <Pergunungan />
      <Sungai />
      <Tasik />

      {/* 6. Laluan pengembaraan keemasan */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={JALAN_D} stroke="#B9924A" strokeWidth="22" />
        <path d={JALAN_D} stroke="#EFD595" strokeWidth="15" />
        <path d={JALAN_D} stroke="#D6AE5C" strokeWidth="2.5" strokeDasharray="8 12" />
      </g>

      {/* 7. Jambatan kayu */}
      <Jambatan />

      {/* 8. Hutan rimba padat & pokok bertaburan */}
      <Hutan />
      <PokokSerak />

      {/* 9. Penempatan & mercu tanda */}
      <Kampung />
      <Pekan />
      <Jeti />
      <KapalLayar />
      <Istana />

      {/* 10. Hiasan peta */}
      <Kompas />
    </svg>
  );
}
