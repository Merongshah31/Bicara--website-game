/**
 * PulauScenery.tsx — Ciri geografi pulau: hutan rimba padat, pergunungan
 * bersalji, sungai & jambatan, tasik biru, gurun berketak dan pulau kecil.
 */
import { useMemo } from 'react';
import { mulberry32, titikDalamElips } from '@/lib/random';
import { Kaktus, PokokPain, PokokPalma, PokokRimbun } from './artPieces';

/* ============================================================
   Hutan rimba padat (Barat Laut — T1)
   ============================================================ */
export function Hutan() {
  const pokok = useMemo(() => {
    const rng = mulberry32(31415);
    return titikDalamElips(rng, 330, 320, 218, 148, 82)
      .map((t) => ({ ...t, s: 0.8 + rng() * 0.5, pain: rng() > 0.45 }))
      .sort((a, b) => a.y - b.y);
  }, []);

  return (
    <g>
      {pokok.map((t, i) =>
        t.pain ? (
          <PokokPain key={i} x={t.x} y={t.y} s={t.s} />
        ) : (
          <PokokRimbun key={i} x={t.x} y={t.y} s={t.s} />
        ),
      )}
    </g>
  );
}

/* ============================================================
   Pokok bertaburan di serata pulau
   ============================================================ */
export function PokokSerak() {
  const pokok = useMemo(() => {
    const rng = mulberry32(2718);
    return titikDalamElips(rng, 740, 480, 560, 300, 60)
      .filter((t) => {
        const dalamHutan = (t.x - 330) ** 2 / 218 ** 2 + (t.y - 320) ** 2 / 148 ** 2 < 1;
        const dalamGunung = t.x > 470 && t.x < 880 && t.y < 285;
        const dalamGurun = t.x > 820 && t.x < 1215 && t.y > 530 && t.y < 790;
        const dalamTasik = (t.x - 1190) ** 2 / 118 ** 2 + (t.y - 430) ** 2 / 84 ** 2 < 1;
        const dalamKampung = t.x > 900 && t.x < 1110 && t.y > 205 && t.y < 335;
        const dalamPekan = t.x > 195 && t.x < 485 && t.y > 515 && t.y < 690;
        const dalamIstana = t.x > 615 && t.x < 790 && t.y > 500 && t.y < 690;
        return !(
          dalamHutan ||
          dalamGunung ||
          dalamGurun ||
          dalamTasik ||
          dalamKampung ||
          dalamPekan ||
          dalamIstana
        );
      })
      .map((t) => ({ ...t, s: 0.65 + rng() * 0.4, pain: rng() > 0.5 }))
      .sort((a, b) => a.y - b.y);
  }, []);

  return (
    <g>
      {pokok.map((t, i) =>
        t.pain ? (
          <PokokPain key={i} x={t.x} y={t.y} s={t.s} />
        ) : (
          <PokokRimbun key={i} x={t.x} y={t.y} s={t.s} />
        ),
      )}
    </g>
  );
}

/* ============================================================
   Pergunungan bersalji (Utara — T2)
   ============================================================ */
export function Pergunungan() {
  return (
    <g transform="translate(660, 195)">
      <polygon points="-145,55 -70,-85 15,55" fill="#6F7F91" stroke="#3E4B59" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="-70,-85 -98,-32 -72,-20 -52,-36 -40,-24" fill="#F8FAFC" stroke="#D5DEE7" strokeWidth="1.4" />
      <polygon points="10,55 95,-75 180,55" fill="#627385" stroke="#3E4B59" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="95,-75 68,-26 95,-14 118,-28 124,-18" fill="#F1F5F9" stroke="#D5DEE7" strokeWidth="1.4" />
      <polygon points="-85,68 15,-108 115,68" fill="#7D8E9F" stroke="#3E4B59" strokeWidth="3" strokeLinejoin="round" />
      <polygon points="15,-108 -22,-42 4,-26 26,-42 48,-30" fill="#FFFFFF" stroke="#D5DEE7" strokeWidth="1.5" />
      <path d="M-12 68 L-12 36 A26 26 0 0 1 40 36 L40 68 Z" fill="#1E293B" stroke="#475569" strokeWidth="3" />
      <path d="M2 68 V48 A13 13 0 0 1 28 48 V68" fill="#0F172A" opacity="0.65" />
    </g>
  );
}

/* ============================================================
   Sungai berliku & jambatan
   ============================================================ */
const SUNGAI_D =
  'M 735 215 C 690 300 640 340 665 420 C 690 500 600 545 615 640 C 628 720 585 780 600 852';

export function Sungai() {
  return (
    <g>
      <path d={SUNGAI_D} fill="none" stroke="#136CA8" strokeWidth="36" strokeLinecap="round" />
      <path d={SUNGAI_D} fill="none" stroke="url(#riverGrad)" strokeWidth="26" strokeLinecap="round" />
      <path
        d={SUNGAI_D}
        fill="none"
        stroke="#9EE8FF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="20 30"
        opacity="0.55"
      />
    </g>
  );
}

export function Jambatan() {
  return (
    <g transform="translate(668, 425) rotate(-14)">
      <rect x="-42" y="-16" width="84" height="32" rx="6" fill="#A66B36" stroke="#5A3416" strokeWidth="2.5" />
      {[-28, -14, 0, 14, 28].map((lx) => (
        <line key={lx} x1={lx} y1="-15" x2={lx} y2="15" stroke="#6E411C" strokeWidth="2" />
      ))}
      <rect x="-44" y="-21" width="88" height="6" rx="3" fill="#7D4A20" stroke="#4D2B10" strokeWidth="1.5" />
      <rect x="-44" y="15" width="88" height="6" rx="3" fill="#7D4A20" stroke="#4D2B10" strokeWidth="1.5" />
    </g>
  );
}

/* ============================================================
   Tasik Biru (Timur — T4)
   ============================================================ */
export function Tasik() {
  return (
    <g>
      <ellipse cx="1190" cy="430" rx="100" ry="66" fill="url(#riverGrad)" stroke="#1573B0" strokeWidth="5" />
      <ellipse cx="1165" cy="410" rx="42" ry="13" fill="#9EE8FF" opacity="0.45" />
      <path
        d="M 1130 452 q 16 -7 32 0 q 16 7 32 0"
        fill="none"
        stroke="#CFF3FF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.8"
      />
    </g>
  );
}

/* ============================================================
   Gurun berketak (Tenggara — T6)
   ============================================================ */
const GURUN_D =
  'M 880 600 C 930 550 1080 548 1140 600 C 1190 642 1165 715 1080 742 ' +
  'C 985 772 895 748 862 690 C 838 648 848 618 880 600 Z';

export function Gurun() {
  return (
    <g>
      <path d={GURUN_D} fill="url(#desertGrad)" stroke="#D6AE5C" strokeWidth="3.5" strokeLinejoin="round" />
      <path
        d="M 905 640 q 45 -16 90 0 M 930 690 q 55 -14 104 2"
        fill="none"
        stroke="#D6AE5C"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      <Kaktus x={945} y={640} s={1.15} />
      <Kaktus x={1062} y={655} s={0.9} />
      <Kaktus x={1000} y={706} s={0.75} />
      <PokokPalma x={1118} y={648} s={1.0} flip={-1} />
      <PokokPalma x={898} y={614} s={0.85} />
    </g>
  );
}

/* ============================================================
   Pulau kecil di selatan
   ============================================================ */
export function PulauKecil() {
  return (
    <g>
      <ellipse cx="470" cy="862" rx="54" ry="23" fill="url(#sandGrad)" stroke="#8C6230" strokeWidth="3" />
      <ellipse cx="470" cy="858" rx="40" ry="15" fill="#77C343" />
      <PokokPalma x={470} y={852} s={0.72} />
    </g>
  );
}
