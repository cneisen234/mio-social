"use client";

import { useEffect, useRef, useState } from "react";
import { useOpenStatus } from "@/components/OpenSign";
import { lessMotion, onceSeen, play } from "@/lib/motion";

// The trailer window's hatch, hinged along its top. Drawn in the trailer picture's own measures.

const LEFT = 552;
const RIGHT = 1088;
const HINGE = 116;
const TALL = 290;
const MIDDLE = (LEFT + RIGHT) / 2;
/** Where the eye is: level with the counter, this far away. */
const EYE = { y: 372, far: 1150 };
const WIDE_OPEN = 1.5;
const TRIM = 11;
const LIFT_MS = 1150;

type Spot = [number, number];
const points = (spots: Spot[]) => spots.map((spot) => spot.map((n) => n.toFixed(1)).join(" ")).join("L");

/** `lift`: 0 is shut, 1 is up. */
function Drawing({ lift }: { lift: number }) {
  const angle = lift * WIDE_OPEN;
  /** A spot on the hatch, `down` from its hinge, as it's seen from the front. */
  const at = (x: number, down: number): Spot => {
    const near = EYE.far / (EYE.far - down * Math.sin(angle));
    return [MIDDLE + (x - MIDDLE) * near, EYE.y + (HINGE + down * Math.cos(angle) - EYE.y) * near];
  };
  const panel = (x0: number, x1: number, from: number, to: number) => `M${points([at(x0, from), at(x1, from), at(x1, to), at(x0, to)])}Z`;
  const inside = panel(LEFT + TRIM, RIGHT - TRIM, TRIM, TALL - TRIM);
  const fromOutside = at(MIDDLE, TALL)[1] > HINGE;
  const arms = (down: number) => `M${points([[LEFT, HINGE + 130], at(LEFT + 10, TALL * down)])}M${points([[RIGHT, HINGE + 130], at(RIGHT - 10, TALL * down)])}`;
  return (
    <>
      {lift > 0.05 && (
        <g fill="none" strokeLinecap="round">
          <path d={arms(0.62)} stroke="var(--trailer-trim)" strokeWidth="7" />
          <path d={arms(0.3)} stroke="var(--metal)" strokeWidth="3" />
        </g>
      )}
      <path d={panel(LEFT, RIGHT, 0, TALL)} fill="var(--trailer-trim)" />
      {fromOutside ? (
        <>
          <path d={inside} fill="url(#hatch-side)" />
          <path d={panel(LEFT + 60, LEFT + 190, TRIM, TALL - TRIM) + panel(LEFT + 214, LEFT + 240, TRIM, TALL - TRIM)} fill="var(--sticker)" opacity="0.08" />
          <path d={inside} fill="var(--trailer-trim)" opacity={0.5 * Math.sin(angle)} />
          {[LEFT + 130, RIGHT - 130].map((x) => (
            <g key={x}>
              <path d={panel(x - 24, x + 24, TALL - 42, TALL - 24)} fill="var(--metal)" />
              <path d={panel(x - 15, x + 15, TALL - 37, TALL - 30)} fill="var(--trailer-trim)" />
            </g>
          ))}
        </>
      ) : (
        <>
          <path d={inside} fill="var(--trailer-under)" />
          <path d={panel(LEFT + TRIM, RIGHT - TRIM, TALL * 0.48, TALL * 0.53)} fill="var(--trailer-trim)" />
        </>
      )}
    </>
  );
}

export default function Hatch() {
  const ref = useRef<SVGSVGElement>(null);
  const open = useOpenStatus()?.open ?? false;
  const [seen, setSeen] = useState(false);
  const [lift, setLift] = useState(0);
  const now = useRef(0);

  useEffect(() => onceSeen(ref.current!, 0.3, () => setSeen(true)), []);
  useEffect(() => {
    const to = seen && open ? 1 : 0;
    const from = now.current;
    if (to === from) return;
    const draw = (part: number) => {
      now.current = from + (to - from) * (1 - (1 - part) ** 3);
      setLift(now.current);
    };
    return play(lessMotion() ? 1 : LIFT_MS, draw);
  }, [seen, open]);

  return (
    <svg ref={ref} viewBox="-380 0 2200 800" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="hatch-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--trailer-lit)" />
          <stop offset="1" stopColor="var(--trailer)" />
        </linearGradient>
      </defs>
      <Drawing lift={lift} />
    </svg>
  );
}
