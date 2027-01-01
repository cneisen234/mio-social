// A liquid that can be stirred. It keeps, for every spot, how far what's there has moved: the drawing looks its picture up
// there, so the edges stay crisp and it can always find its way back to rest.

import type { Kit } from "@/lib/gl";

const HEAD = "in vec2 uv; out vec4 o;\n";
const CARRY = `${HEAD}uniform sampler2D flow, src; uniform float dt, keep, track;
void main(){ vec2 v=texture(flow,uv).xy; o=texture(src,uv-v*dt)*keep; o.xy-=track*v*dt; }`;
const SPREAD = `${HEAD}uniform sampler2D flow; uniform float px;
void main(){ o=vec4(.5*(texture(flow,uv+vec2(px,0)).x-texture(flow,uv-vec2(px,0)).x+texture(flow,uv+vec2(0,px)).y-texture(flow,uv-vec2(0,px)).y),0,0,1); }`;
const PRESS = `${HEAD}uniform sampler2D press, spread; uniform float px;
void main(){ o=vec4((texture(press,uv+vec2(px,0)).x+texture(press,uv-vec2(px,0)).x+texture(press,uv+vec2(0,px)).x+texture(press,uv-vec2(0,px)).x-texture(spread,uv).x)*.25,0,0,1); }`;

const GRID = 128;
const PRESS_ROUNDS = 16;

/** A push at a spot: both run from 0 to 1 across the canvas, up being more. */
export type Push = { at: readonly number[]; push: readonly number[] };

/**
 * `room`: GLSL for `float room(vec2 uv)`, 1 where the liquid may move and 0 where it stands.
 * `middle`: what it spins around. `tight`: how much faster the middle spins than the edge.
 */
export function startFluid(kit: Kit, { room, middle, tight }: { room: string; middle: readonly number[]; tight: number }) {
  const paint = {
    carry: kit.program(CARRY),
    push: kit.program(`${HEAD}${room}uniform sampler2D flow; uniform vec2 at, push, middle; uniform float spin, tight;
void main(){ vec2 v=texture(flow,uv).xy, d=uv-at; v+=push*exp(-dot(d,d)/.004); vec2 c=uv-middle; v+=spin*vec2(c.y,-c.x)*(.45+exp(-dot(c,c)*tight)); o=vec4(v*room(uv),0,1); }`),
    spread: kit.program(SPREAD),
    press: kit.program(PRESS),
    even: kit.program(`${HEAD}${room}uniform sampler2D press, flow; uniform float px;
void main(){ vec2 g=.5*vec2(texture(press,uv+vec2(px,0)).x-texture(press,uv-vec2(px,0)).x,texture(press,uv+vec2(0,px)).x-texture(press,uv-vec2(0,px)).x); o=vec4((texture(flow,uv).xy-g)*room(uv),0,1); }`),
  };
  const flow = kit.pair(GRID);
  const press = kit.pair(GRID);
  const spread = kit.pair(GRID);
  const moved = kit.pair(3 * GRID, true);
  const px = 1 / GRID;
  let spin = 0;

  return {
    flow: () => flow.read.texture,
    moved: () => moved.read.texture,
    turn(by: number) {
      spin += by;
    },
    /** `home`: how fast it finds its own shape again. */
    step(dt: number, pushes: Push[], home: number) {
      const stir = (at: readonly number[], push: readonly number[], turn: number) => kit.next(paint.push, flow, { flow: flow.read.texture, at, push, middle, tight, spin: turn });
      kit.next(paint.carry, flow, { flow: flow.read.texture, src: flow.read.texture, dt, keep: Math.exp(-dt * 1.25), track: 0 });
      for (const { at, push } of pushes) stir(at, push, 0);
      stir([0, 0], [0, 0], spin * dt);
      spin *= Math.exp(-dt * 2.3);
      kit.next(paint.spread, spread, { flow: flow.read.texture, px });
      for (let i = 0; i < PRESS_ROUNDS; i++) kit.next(paint.press, press, { press: press.read.texture, spread: spread.read.texture, px });
      kit.next(paint.even, flow, { press: press.read.texture, flow: flow.read.texture, px });
      kit.next(paint.carry, moved, { flow: flow.read.texture, src: moved.read.texture, dt, keep: Math.exp(-dt * home), track: 1 });
    },
  };
}

const HARDEST_PUSH = 0.45;

/** Where a pointer is on the canvas, as the liquid counts it. */
export function spotOn(canvas: HTMLCanvasElement, e: PointerEvent): number[] {
  const box = canvas.getBoundingClientRect();
  return [(e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height];
}

/** Turns a pointer moving over the canvas into pushes. */
export function stirWith(canvas: HTMLCanvasElement, pushed: (push: Push) => void): () => void {
  let before: number[] | null = null;
  const hold = (v: number) => Math.max(-HARDEST_PUSH, Math.min(HARDEST_PUSH, v * 10));
  const move = (e: PointerEvent) => {
    const at = spotOn(canvas, e);
    if (before) pushed({ at, push: [hold(at[0] - before[0]), hold(at[1] - before[1])] });
    before = at;
  };
  const leave = () => {
    before = null;
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  return () => {
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerleave", leave);
  };
}
