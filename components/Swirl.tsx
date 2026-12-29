// The ribbon between two sections, from the bands of their logo's swirl. Drawn 2400 wide and cut from the middle, so it
// keeps its shape at any width.

const BANDS = ["var(--strawberry)", "var(--peel)", "var(--mango)", "var(--teal)"];

// The ribbon's top edge, and how thick it is at each end.
const P = [
  [0, 112],
  [700, 142],
  [1500, 14],
  [2400, 46],
] as const;
const THICK_LEFT = 21;
const THICK_RIGHT = 11;
const H = 220;

/** The line between two bands: 0 is the ribbon's top, BANDS.length its bottom. */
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

/** `top` and `bottom`: the colors of the sections above and below it. */
export default function Swirl({ top, bottom, flip = false }: { top: string; bottom: string; flip?: boolean }) {
  return (
    // Both colors also stand behind the drawing, or a hairline of the page shows along its edges.
    <div className="pointer-events-none relative -my-px overflow-x-clip" style={{ background: `linear-gradient(${top} 50%, ${bottom} 50%)` }} aria-hidden="true">
      <svg
        viewBox={`0 0 2400 ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="block h-[max(88px,9.17vw)] w-full"
        overflow="visible"
      >
        <g transform={flip ? "translate(2400 0) scale(-1 1)" : undefined}>
          <path d={TOP} fill={top} />
          <path d={BOTTOM} fill={bottom} />
          {BAND_PATHS.map((d, i) => (
            <path key={i} d={d} fill={BANDS[i]} stroke={BANDS[i]} strokeWidth="0.75" />
          ))}
          <path
            d={SHINE}
            fill="none"
            stroke="var(--sticker)"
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
