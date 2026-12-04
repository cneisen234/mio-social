import { useId } from "react";

// A drawn Mio Social cup: a clear plastic cup with the drink showing through in
// layers, boba pearls at the bottom when it has them, a straw, and their swirl
// sticker on the front (the look of the drinks in their posts). Used in place
// of drink photos, since the business has no real ones yet.

export type CupLook = {
  /** top layer of the drink */
  top: string;
  /** bottom layer (fruit purée, syrup) */
  bottom: string;
  /** true for classic dark pearls, or a color for fruit boba */
  boba?: boolean | string;
  /** "dome" for smoothies, "flat" for refreshers, "hot" for a paper cup */
  lid?: "dome" | "flat" | "hot";
  /** a refresher: clear, with fruit slices floating */
  slices?: string;
};

const CUP = "M16 52 L104 52 L93 178 Q92 186 84 186 L36 186 Q28 186 27 178 Z";

export default function Cup({ look, className = "" }: { look: CupLook; className?: string }) {
  const id = useId().replace(/:/g, "");
  const lid = look.lid ?? "dome";
  if (lid === "hot") return <HotCup look={look} id={id} className={className} />;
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

      {/* straw */}
      <rect x="66" y="2" width="9" height="74" rx="4.5" transform="rotate(10 70 40)" fill="var(--strawberry)" />
      <rect x="68" y="2" width="2.5" height="70" rx="1.25" transform="rotate(10 70 40)" fill="#fff" opacity="0.45" />

      {/* the drink, inside the cup */}
      <g clipPath={`url(#cup-${id})`}>
        <rect x="0" y={look.slices ? 66 : 58} width="120" height="140" fill={`url(#drink-${id})`} opacity={look.slices ? 0.9 : 1} />
        {/* a soft wave where the layers meet */}
        <path d="M0 150 Q20 143 40 150 T80 150 T120 150 V200 H0Z" fill={look.bottom} />
        {look.slices &&
          [
            [38, 98, 14],
            [76, 120, 12],
            [52, 140, 11],
          ].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r} fill={look.slices} />
              <circle cx={cx} cy={cy} r={r - 3.5} fill="#fff" opacity="0.35" />
            </g>
          ))}
        {look.boba &&
          [
            [36, 176], [50, 179], [64, 177], [78, 179], [90, 175],
            [43, 166], [57, 168], [71, 167], [85, 165],
            [30, 167], [50, 157], [66, 158],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r="6.2" fill={typeof look.boba === "string" ? look.boba : "#3A2117"} />
              <circle cx={cx - 2} cy={cy - 2} r="1.6" fill="#fff" opacity="0.45" />
            </g>
          ))}
        {/* clear plastic: a glare down the left side */}
        <path d="M24 60 L32 60 L38 176 L33 176 Z" fill="#fff" opacity="0.4" />
      </g>
      <path d={CUP} fill="none" stroke="rgba(18,54,54,0.28)" strokeWidth="2" />

      {/* lid */}
      {lid === "dome" ? (
        <>
          <path d="M12 54 Q60 8 108 54 Z" fill="#fff" opacity="0.55" stroke="rgba(18,54,54,0.28)" strokeWidth="2" />
          <path d="M30 40 Q44 26 60 23" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        </>
      ) : null}
      <rect x="10" y="48" width="100" height="8" rx="4" fill="#fff" stroke="rgba(18,54,54,0.28)" strokeWidth="2" />

      {/* their swirl sticker on the cup */}
      <circle cx="60" cy="112" r="21" fill="#fff" />
      <image href="/brand/mio-social-badge.svg" x="41" y="93" width="38" height="38" />
    </svg>
  );
}

/** Coffee and hot tea: a paper cup with a sleeve in the drink's color, and steam. */
function HotCup({ look, id, className }: { look: CupLook; id: string; className: string }) {
  return (
    <svg viewBox="0 0 120 200" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`cup-${id}`}>
          <path d={CUP} />
        </clipPath>
      </defs>

      {/* steam */}
      <g fill="none" stroke={look.bottom} strokeWidth="4" strokeLinecap="round" opacity="0.35">
        <path d="M48 28 q-7 -6 0 -12 t0 -12" />
        <path d="M70 28 q-7 -6 0 -12 t0 -12" />
      </g>

      <g clipPath={`url(#cup-${id})`}>
        <rect x="0" y="50" width="120" height="140" fill="#fff" />
        <rect x="0" y="80" width="120" height="66" fill={look.bottom} />
        <path d="M24 60 L32 60 L38 176 L33 176 Z" fill="#fff" opacity="0.25" />
        <path d="M92 52 H110 V190 H80 Z" fill="rgba(18,54,54,0.07)" />
      </g>
      <path d={CUP} fill="none" stroke="rgba(18,54,54,0.28)" strokeWidth="2" />

      {/* lid */}
      <path d="M20 48 L24 38 Q25 35 29 35 H91 Q95 35 96 38 L100 48 Z" fill="#fff" stroke="rgba(18,54,54,0.28)" strokeWidth="2" strokeLinejoin="round" />
      <rect x="10" y="46" width="100" height="10" rx="5" fill="#fff" stroke="rgba(18,54,54,0.28)" strokeWidth="2" />

      <circle cx="60" cy="112" r="21" fill="#fff" />
      <image href="/brand/mio-social-badge.svg" x="41" y="93" width="38" height="38" />
    </svg>
  );
}
