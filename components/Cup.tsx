import { useId } from "react";

// Stands in for photos of the drinks: the shop has none yet.

export type CupLook = {
  /** The drink's color, and the color of what's sunk to the bottom. */
  top: string;
  bottom: string;
  /** The color of its pearls. */
  boba?: string;
  /** "hot": a paper cup. */
  lid: "dome" | "flat" | "hot";
  /** The color of the fruit slices in it. */
  slices?: string;
};

const CUP = "M16 52 L104 52 L93 178 Q92 186 84 186 L36 186 Q28 186 27 178 Z";

export default function Cup({ look, className }: { look: CupLook; className: string }) {
  const id = useId().replace(/:/g, "");
  if (look.lid === "hot") return <HotCup look={look} id={id} className={className} />;
  return (
    <svg viewBox="0 0 120 200" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`cup-${id}`}>
          <path d={CUP} />
        </clipPath>
        <linearGradient id={`drink-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.top} />
          <stop offset="0.62" stopColor={look.top} />
          <stop offset="0.78" stopColor={look.bottom} />
          <stop offset="1" stopColor={look.bottom} />
        </linearGradient>
      </defs>

      <rect x="66" y="2" width="9" height="74" rx="4.5" transform="rotate(10 70 40)" fill="var(--strawberry)" />
      <rect x="68" y="2" width="2.5" height="70" rx="1.25" transform="rotate(10 70 40)" fill="var(--sticker)" opacity="0.45" />

      <g clipPath={`url(#cup-${id})`}>
        <rect x="0" y={look.slices ? 66 : 58} width="120" height="140" fill={`url(#drink-${id})`} opacity={look.slices ? 0.9 : 1} />
        <path d="M0 150 Q20 143 40 150 T80 150 T120 150 V200 H0Z" fill={look.bottom} />
        {look.slices &&
          [
            [38, 98, 14],
            [76, 120, 12],
            [52, 140, 11],
          ].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r} fill={look.slices} />
              <circle cx={cx} cy={cy} r={r - 3.5} fill="var(--sticker)" opacity="0.35" />
            </g>
          ))}
        {look.boba &&
          [
            [36, 176], [50, 179], [64, 177], [78, 179], [90, 175],
            [43, 166], [57, 168], [71, 167], [85, 165],
            [30, 167], [50, 157], [66, 158],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r="6.2" fill={look.boba} />
              <circle cx={cx - 2} cy={cy - 2} r="1.6" fill="var(--sticker)" opacity="0.45" />
            </g>
          ))}
        <path d="M24 60 L32 60 L38 176 L33 176 Z" fill="var(--sticker)" opacity="0.4" />
      </g>
      <path d={CUP} fill="none" stroke="var(--cup-line)" strokeWidth="2" />

      {look.lid === "dome" && (
        <>
          <path d="M12 54 Q60 8 108 54 Z" fill="var(--sticker)" opacity="0.55" stroke="var(--cup-line)" strokeWidth="2" />
          <path d="M30 40 Q44 26 60 23" fill="none" stroke="var(--sticker)" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        </>
      )}
      <rect x="10" y="48" width="100" height="8" rx="4" fill="var(--sticker)" stroke="var(--cup-line)" strokeWidth="2" />

      <SwirlSticker />
    </svg>
  );
}

const SwirlSticker = () => (
  <>
    <circle cx="60" cy="112" r="21" fill="var(--sticker)" />
    <image href="/brand/mio-social-badge.svg" x="41" y="93" width="38" height="38" />
  </>
);

function HotCup({ look, id, className }: { look: CupLook; id: string; className: string }) {
  return (
    <svg viewBox="0 0 120 200" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`cup-${id}`}>
          <path d={CUP} />
        </clipPath>
      </defs>

      <g fill="none" stroke={look.bottom} strokeWidth="4" strokeLinecap="round" opacity="0.35">
        <path d="M48 28 q-7 -6 0 -12 t0 -12" />
        <path d="M70 28 q-7 -6 0 -12 t0 -12" />
      </g>

      <g clipPath={`url(#cup-${id})`}>
        <rect x="0" y="50" width="120" height="140" fill="var(--sticker)" />
        <rect x="0" y="80" width="120" height="66" fill={look.bottom} />
        <path d="M24 60 L32 60 L38 176 L33 176 Z" fill="var(--sticker)" opacity="0.25" />
        <path d="M92 52 H110 V190 H80 Z" fill="var(--cup-shade)" />
      </g>
      <path d={CUP} fill="none" stroke="var(--cup-line)" strokeWidth="2" />

      <path d="M20 48 L24 38 Q25 35 29 35 H91 Q95 35 96 38 L100 48 Z" fill="var(--sticker)" stroke="var(--cup-line)" strokeWidth="2" strokeLinejoin="round" />
      <rect x="10" y="46" width="100" height="10" rx="5" fill="var(--sticker)" stroke="var(--cup-line)" strokeWidth="2" />

      <SwirlSticker />
    </svg>
  );
}
