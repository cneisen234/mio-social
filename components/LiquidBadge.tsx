"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import liquid from "@/data/liquid.json";
import { spotOn, startFluid, stirWith, type Push } from "@/lib/fluid";
import { fitCanvas, glKit, loadPicture, rgb } from "@/lib/gl";
import { lessMotion, ticker } from "@/lib/motion";

// The logo's own swirl, as liquid. It settles back into the logo exactly as it is drawn; the lettering, the fruit and the
// splashes stay still. Places run from 0 to 1 across the logo.

const SIZE = 500;
const MIDDLE = [0.498, 0.552];

/** Free in the swirl, still at the fruit, the leaves and the edge. */
const ROOM = `
float clear(vec2 p, vec2 c, float r){ return smoothstep(r,r+.055,length(p-c)); }
float room(vec2 uv){ vec2 p=vec2(uv.x,1.-uv.y); return smoothstep(.40,.31,length(p-vec2(.495,.475)))*clear(p,vec2(.170,.345),.062)*clear(p,vec2(.825,.363),.072)*clear(p,vec2(.775,.715),.082)*clear(p,vec2(.300,.765),.150); }
`;
const HEAD = "in vec2 uv; out vec4 o;\n";
const JUICE = `${HEAD}uniform sampler2D src; uniform vec2 at; uniform vec3 color;
void main(){ float a=smoothstep(.034,.019,length(uv-at)); o=mix(texture(src,uv),vec4(color,1),a); }`;
const DRIFT = `${HEAD}uniform sampler2D flow, src; uniform float dt, keep;
void main(){ o=texture(src,uv-texture(flow,uv).xy*dt)*keep; }`;
const SHOW = `${HEAD}uniform sampler2D art, moved, juice; uniform float px;
vec3 liquid(vec2 p){ vec3 c=texture(art,p+texture(moved,p).xy).rgb; vec4 j=texture(juice,p); return mix(c,j.rgb/max(j.a,.001),smoothstep(.10,.42,j.a)*.94); }
float high(vec2 p){ return dot(liquid(p),vec3(.45,.35,.2)); }
void main(){ vec3 c=liquid(uv); float stirred=smoothstep(.006,.07,length(texture(moved,uv).xy));
  float e=px*2.5; vec2 n=vec2(high(uv+vec2(e,0))-high(uv-vec2(e,0)),high(uv+vec2(0,e))-high(uv-vec2(0,e)));
  float lit=dot(n,vec2(.55,-.83)); c*=1.-clamp(-lit,0.,.5)*.55*stirred; c=mix(c,vec3(1),smoothstep(.10,.42,lit)*.42*stirred);
  o=vec4(c,1)*smoothstep(.4966,.4945,length(uv-.5)); }`;

/** The fruit in the logo: where each is, how large, and where its juice comes out. */
const FRUIT = [
  { at: [0.17, 0.655], reach: 0.085, out: [0.262, 0.63], color: rgb(liquid.juices.strawberry) },
  { at: [0.825, 0.637], reach: 0.085, out: [0.728, 0.6], color: rgb(liquid.juices.kiwi) },
  { at: [0.775, 0.285], reach: 0.09, out: [0.672, 0.324], color: rgb(liquid.juices.blueberry) },
  { at: [0.29, 0.225], reach: 0.1, out: [0.43, 0.32], color: rgb(liquid.juices.hibiscus) },
];
const SQUIRT_SECONDS = 1.1;
const SQUIRT_PUSH = 0.085;
const AWAKE_MS = 7000;
const LEFT_ALONE_MS = 4200;
const FIRST_TURN_MS = 250;

function startLiquid(canvas: HTMLCanvasElement, art: HTMLImageElement): (() => void) | undefined {
  const kit = glKit(canvas);
  if (!kit) return;
  const paint = { juice: kit.program(JUICE), drift: kit.program(DRIFT), show: kit.program(SHOW) };
  const fluid = startFluid(kit, { room: ROOM, middle: MIDDLE, tight: 14 });
  const juice = kit.pair(512);
  const picture = kit.picture(art);
  let pushes: Push[] = [];
  let squirts: (Push & { color: number[]; left: number })[] = [];

  const draw = () => kit.show(paint.show, { art: picture, moved: fluid.moved(), juice: juice.read.texture, px: 1 / canvas.width });
  const clock = ticker((dt) => {
    for (const s of squirts) {
      kit.next(paint.juice, juice, { src: juice.read.texture, at: s.at, color: s.color });
      pushes.push(s);
      s.left -= dt;
    }
    squirts = squirts.filter((s) => s.left > 0);
    fluid.step(dt, pushes, clock.left() < LEFT_ALONE_MS ? 1.5 : 0.45);
    pushes = [];
    kit.next(paint.drift, juice, { flow: fluid.flow(), src: juice.read.texture, dt, keep: Math.exp(-dt * (squirts.length ? 0.1 : 0.42)) });
    draw();
  });
  const turn = (by: number) => {
    fluid.turn(by);
    clock.wake(AWAKE_MS);
  };

  const fruitAt = (e: PointerEvent) => {
    const [x, y] = spotOn(canvas, e);
    return FRUIT.find((f) => Math.hypot(x - f.at[0], y - f.at[1]) < f.reach);
  };
  const point = (e: PointerEvent) => {
    canvas.style.cursor = fruitAt(e) ? "pointer" : "";
  };
  const press = (e: PointerEvent) => {
    const fruit = fruitAt(e);
    if (!fruit) return turn(7);
    // Out of the fruit and off along the swirl, the way it winds
    const [x, y] = [MIDDLE[0] - fruit.out[0], MIDDLE[1] - fruit.out[1]];
    const far = Math.hypot(x, y) / SQUIRT_PUSH;
    squirts.push({ at: fruit.out, color: fruit.color, push: [(x * 0.5 + y * 0.85) / far, (y * 0.5 - x * 0.85) / far], left: SQUIRT_SECONDS });
    turn(5);
  };
  canvas.addEventListener("pointermove", point);
  canvas.addEventListener("pointerdown", press);
  const stops = [
    fitCanvas(canvas, draw),
    stirWith(canvas, (push) => {
      pushes.push(push);
      clock.wake(AWAKE_MS);
    }),
  ];
  const first = setTimeout(() => turn(6), FIRST_TURN_MS);

  return () => {
    clearTimeout(first);
    clock.stop();
    stops.forEach((stop) => stop());
    kit.release();
    canvas.removeEventListener("pointermove", point);
    canvas.removeEventListener("pointerdown", press);
  };
}

/** Their logo, large, with a swirl that can be stirred. As wide as what it stands in. */
export default function LiquidBadge() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (lessMotion()) return;
    let gone = false;
    let stop: (() => void) | undefined;
    loadPicture("/brand/mio-social-liquid.webp").then((art) => {
      if (!gone && ref.current) stop = startLiquid(ref.current, art);
    }, console.error);
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return (
    <div className="relative h-full w-full drop-shadow-(--drop-badge)">
      <Image src="/brand/mio-social-badge.webp" alt="Mio Social logo" width={SIZE} height={SIZE} loading="eager" fetchPriority="high" className="h-full w-full" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full touch-pan-y" aria-hidden="true" />
      <Image src="/brand/mio-social-letters.svg" alt="" width={SIZE} height={SIZE} unoptimized className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
