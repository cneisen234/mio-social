// The ribbon between two sections, from the bands of their logo's swirl. Drawn 2400 wide and cut from the middle, so it
// keeps its shape at any width.

const LENGTH = 2400;
export const RIBBON_HEIGHT = 220;

/** The ribbon's top edge: a curve through these, in the ribbon's own measures. */
export const RIBBON_TOP = [
  [0, 112],
  [700, 142],
  [1500, 14],
  [LENGTH, 46],
] as const;

const SAMPLES = 400;
const curve = (t: number, axis: 0 | 1) => {
  const [a, b, c, d] = RIBBON_TOP.map((point) => point[axis]);
  const left = 1 - t;
  return left ** 3 * a + 3 * left * left * t * b + 3 * left * t * t * c + t ** 3 * d;
};

/** For each pixel across a ribbon this large on the screen, how far down its top edge is. */
export function ribbonEdge(width: number, height: number, flip: boolean): Float32Array {
  const scale = Math.max(height / RIBBON_HEIGHT, width / LENGTH);
  const edge = new Float32Array(Math.ceil(width) + 1);
  let t = 0;
  for (let x = 0; x < edge.length; x++) {
    const along = LENGTH / 2 + (x - width / 2) / scale;
    while (t < 1 && curve(t, 0) < along) t += 1 / SAMPLES;
    edge[flip ? edge.length - 1 - x : x] = curve(t, 1) * scale - (RIBBON_HEIGHT * scale - height) / 2;
  }
  return edge;
}
