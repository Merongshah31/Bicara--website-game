/**
 * artPieces.tsx — Kepingan ilustrasi vektor boleh guna semula untuk Peta Pulau
 * BICARA (gaya peta pulau kartun buku cerita). 100% kod SVG, tiada fail gambar.
 */

export function PokokPain({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx="0" cy="24" rx="14" ry="5" fill="#2E6B1E" opacity="0.32" />
      <rect x="-3" y="10" width="6" height="14" rx="2" fill="#6E4422" />
      <path d="M0 -24 L16 4 L-16 4 Z" fill="#2C7A2B" stroke="#1E541E" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M0 -14 L19 14 L-19 14 Z" fill="#236623" stroke="#1B4D1B" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M0 -24 L8 -4 L-6 -4 Z" fill="#46A340" opacity="0.6" />
    </g>
  );
}

export function PokokRimbun({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx="0" cy="20" rx="15" ry="5" fill="#2E6B1E" opacity="0.3" />
      <rect x="-3.5" y="6" width="7" height="14" rx="2" fill="#734824" />
      <circle cx="-10" cy="0" r="11" fill="#3B9432" stroke="#225E1D" strokeWidth="1.5" />
      <circle cx="10" cy="1" r="10.5" fill="#33852B" stroke="#225E1D" strokeWidth="1.5" />
      <circle cx="0" cy="-8" r="13" fill="#4EB342" stroke="#225E1D" strokeWidth="1.5" />
      <circle cx="-4" cy="-12" r="5" fill="#7AD665" opacity="0.55" />
    </g>
  );
}

export function PokokPalma({
  x,
  y,
  s = 1,
  flip = 1,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s * flip}, ${s})`}>
      <ellipse cx="4" cy="28" rx="12" ry="4" fill="#9E7E3A" opacity="0.35" />
      <path d="M0 28 Q-4 10 4 -10" fill="none" stroke="#8C5B2E" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M4 -10 Q-14 -18 -22 -6 Q-8 -10 4 -10 Z" fill="#2F8F36" stroke="#1E5E23" strokeWidth="1.2" />
      <path d="M4 -10 Q22 -20 28 -4 Q14 -10 4 -10 Z" fill="#38A33F" stroke="#1E5E23" strokeWidth="1.2" />
      <path d="M4 -10 Q-8 -28 8 -26 Q8 -16 4 -10 Z" fill="#46BA4E" stroke="#1E5E23" strokeWidth="1.2" />
      <path d="M4 -10 Q18 -6 22 8 Q10 0 4 -10 Z" fill="#2A7D30" stroke="#1E5E23" strokeWidth="1.2" />
    </g>
  );
}

/** Kaktus saguaro untuk zon gurun. */
export function Kaktus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx="0" cy="20" rx="14" ry="5" fill="#9E7E3A" opacity="0.35" />
      <path d="M0 18 V-24" stroke="#3E9E5A" strokeWidth="12" strokeLinecap="round" />
      <path
        d="M0 -6 H-15 V-20"
        stroke="#3E9E5A"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M0 -14 H15 V-26"
        stroke="#3E9E5A"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M-3 -22 V14" stroke="#57B872" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
    </g>
  );
}

export function RumahComel({
  x,
  y,
  bumbung = '#D44835',
  s = 1,
}: {
  x: number;
  y: number;
  bumbung?: string;
  s?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx="0" cy="24" rx="26" ry="7" fill="#3A2412" opacity="0.22" />
      <rect x="-20" y="-2" width="40" height="24" rx="2" fill="#F8EBD0" stroke="#5C3A1E" strokeWidth="1.8" />
      <path d="M-25 0 L0 -22 L25 0 Z" fill={bumbung} stroke="#5C3A1E" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="-5" y="9" width="10" height="13" rx="1.5" fill="#7D4E28" stroke="#4A2C14" strokeWidth="1.2" />
      <rect x="-15" y="4" width="7" height="7" rx="1" fill="#8CD4F5" stroke="#4A2C14" strokeWidth="1.1" />
      <rect x="8" y="4" width="7" height="7" rx="1" fill="#8CD4F5" stroke="#4A2C14" strokeWidth="1.1" />
    </g>
  );
}

/** Menara jam bandar. */
export function MenaraJam({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx="0" cy="58" rx="20" ry="6" fill="#3A2412" opacity="0.22" />
      <rect x="-12" y="0" width="24" height="58" fill="#EFE4CC" stroke="#5C3A1E" strokeWidth="2" />
      <polygon points="-16,0 0,-32 16,0" fill="#D94B38" stroke="#5C3A1E" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="0" cy="18" r="7" fill="#FFFDF7" stroke="#5C3A1E" strokeWidth="1.5" />
      <path d="M0 18 V13 M0 18 H4" stroke="#5C3A1E" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="-9" y="34" width="7" height="9" rx="1" fill="#8CD4F5" stroke="#5C3A1E" strokeWidth="1.1" />
      <rect x="2" y="34" width="7" height="9" rx="1" fill="#8CD4F5" stroke="#5C3A1E" strokeWidth="1.1" />
      <path d="M0 -32 V-44" stroke="#5C3A1E" strokeWidth="1.6" />
      <polygon points="0,-44 16,-39 0,-34" fill="#E63946" stroke="#8C1D24" strokeWidth="1.2" />
    </g>
  );
}
