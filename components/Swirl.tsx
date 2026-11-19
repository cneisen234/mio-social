// The Swirl Ribbon: Mio Social's signature visual, built from the bands of
// their logo's swirl. Between two sections the swirl's colors (strawberry,
// orange, mango, teal) sweep across the page as one ribbon that tapers like the
// tail of the swirl, so each section flows into the next the way the fruit
// colors twist together in the badge.
//
// Drawn on a wide 2400-unit canvas and center-sliced, so the bands keep their
// shape at any width (never stretched).

const BANDS = ["var(--strawberry)", "var(--peel)", "var(--mango)", "var(--teal)"];

// The ribbon's top edge, and how thick it is at each end (left → right taper).
const P = [
  [0, 112],
  [700, 142],
  [1500, 14],
  [2400, 46],
] as const;
const THICK_LEFT = 21;
const THICK_RIGHT = 11;
const H = 220;

// The control points of boundary j (0 = ribbon top, BANDS.length = ribbon bottom).
function edge(j: number) {
  return P.map(([x, y], i) => {
    const t = i / (P.length - 1);
    const off = j * (THICK_LEFT * (1 - t) + THICK_RIGHT * t);
    return [x, y + off] as const;
  });
}
const pt = ([x, y]: readonly [number, number]) => `${x} ${y}`;
const forward = (e: ReturnType<typeof edge>) => `${pt(e[0])}C${pt(e[1])} ${pt(e[2])} ${pt(e[3])}`;
const backward = (e: ReturnType<typeof edge>) => `${pt(e[3])}C${pt(e[2])} ${pt(e[1])} ${pt(e[0])}`;

// The fills run past the canvas edges so no hairline shows where the ribbon
// meets the sections above and below.
const TOP = `M-20 -20H2420V${edge(0)[3][1]}H2400L${backward(edge(0))}H-20Z`;
const BOTTOM = `M-20 ${H + 20}V${edge(BANDS.length)[0][1]}H0C${pt(edge(BANDS.length)[1])} ${pt(edge(BANDS.length)[2])} ${pt(edge(BANDS.length)[3])}H2420V${H + 20}Z`;
const BAND_PATHS = BANDS.map((_, j) => `M${forward(edge(j))}L${backward(edge(j + 1))}Z`);
const SHINE = `M${forward(edge(0.45))}`;

export default function Swirl({
  top,
  bottom,
  flip = false,
  className = "",
}: {
  /** the color of the section above */
  top: string;
  /** the color of the section below */
  bottom: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    // The two section colors sit behind the drawing, so its soft top and bottom
    // edges blend into them instead of showing a hairline of page background.
    <div
      className={`pointer-events-none relative -my-px overflow-x-clip ${className}`}
      style={{ background: `linear-gradient(${top} 50%, ${bottom} 50%)` }}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 2400 ${H}`}
        preserveAspectRatio="xMidYMid slice"
        // Height follows the width (2400 × 220 canvas), so on wide screens the
        // ribbon is never cropped top or bottom; phones keep a minimum and crop
        // the sides instead.
        className="block h-[max(88px,9.17vw)] w-full"
        // the fills run a little past the top and bottom edges to cover the
        // seam; the wrapper clips anything past the sides
        overflow="visible"
      >
        <g transform={flip ? "translate(2400 0) scale(-1 1)" : undefined}>
          <path d={TOP} fill={top} />
          <path d={BOTTOM} fill={bottom} />
          {BAND_PATHS.map((d, i) => (
            <path key={i} d={d} fill={BANDS[i]} stroke={BANDS[i]} strokeWidth="0.75" />
          ))}
          {/* the glossy streak the logo's swirl has */}
          <path
            d={SHINE}
            fill="none"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.45"
            pathLength={100}
            strokeDasharray="16 84"
            strokeDashoffset="-14"
          />
        </g>
      </svg>
    </div>
  );
}
