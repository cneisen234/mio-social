"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import liquid from "@/data/liquid.json";
import { startFluid, stirWith, type Push } from "@/lib/fluid";
import { fitCanvas, glKit, NOISE, rgb } from "@/lib/gl";
import { lessMotion, onceSeen, play, startNear, ticker } from "@/lib/motion";

// The logo's swirl, large. It can be stirred, and a fruit dropped in turns it that fruit's colors.
// In the drawing the round body has radius 1, in the middle of a square that runs from -SPAN to SPAN.

const SPAN = 1.5;

/** The splashes round the edge: where each starts, how far it sweeps, how far out it reaches, how thick. Angles in radians. */
const SPLASHES = [
  [2.95, -0.5, 1.12, 0.07], [2.2, -0.5, 1.13, 0.06], [1.72, -0.66, 1.25, 0.075], [1.05, -0.5, 1.15, 0.065], [0.5, -0.6, 1.24, 0.08],
  [-0.15, -0.5, 1.15, 0.06], [-0.62, -0.62, 1.22, 0.08], [-1.3, -0.5, 1.12, 0.06], [-1.85, -0.64, 1.23, 0.082], [-2.5, -0.5, 1.15, 0.062],
];
/** The drops beyond them: angle, distance, size. */
const DROPS = [
  [2.05, 1.31, 0.034], [1.93, 1.24, 0.018], [0.98, 1.33, 0.036], [0.36, 1.29, 0.026], [-0.25, 1.34, 0.034], [-0.72, 1.28, 0.02], [-1.34, 1.33, 0.038],
  [-1.98, 1.27, 0.022], [-2.6, 1.33, 0.034], [3.06, 1.2, 0.024], [1.5, 1.34, 0.02], [0.02, 1.25, 0.018], [-2.35, 1.38, 0.018],
];
const SHAPE_SIZE = 384;
const BEADS = 44;
const BLEND = 0.045;
/** Farther from a splash than this, nothing in the drawing asks how far it is. */
const REACH = 0.16;

/** How far each spot is from the edge of the liquid: below zero is inside. Each splash is only worked out where it is. */
function splashShape(): Float32Array {
  const spot = (2 * SPAN) / SHAPE_SIZE;
  const place = (i: number) => (i + 0.5) * spot - SPAN;
  const shape = new Float32Array(SHAPE_SIZE ** 2);
  for (let i = 0; i < shape.length; i++) {
    const [x, y] = [place(i % SHAPE_SIZE), place(Math.floor(i / SHAPE_SIZE))];
    const angle = Math.atan2(y, x);
    shape[i] = Math.hypot(x, y) - (0.975 + 0.022 * Math.sin(angle * 5 + 1) + 0.014 * Math.sin(angle * 9));
  }
  const add = (x: number, y: number, size: number, blend: number) => {
    const far = size + REACH;
    const [left, right, low, high] = [x - far, x + far, y - far, y + far].map((v) => Math.max(0, Math.min(SHAPE_SIZE - 1, Math.round((v + SPAN) / spot))));
    for (let row = low; row <= high; row++)
      for (let column = left; column <= right; column++) {
        const i = row * SHAPE_SIZE + column;
        const bead = Math.sqrt((place(column) - x) ** 2 + (place(row) - y) ** 2) - size;
        const near = blend && Math.max(blend - Math.abs(shape[i] - bead), 0) / blend;
        shape[i] = Math.min(shape[i], bead) - (near * near * blend) / 4;
      }
  };
  for (const [from, sweep, out, thick] of SPLASHES)
    for (let bead = 0; bead <= BEADS; bead++) {
      const t = bead / BEADS;
      const angle = from + sweep * 1.25 * (1 - (1 - t) ** 1.9);
      const far = 0.93 + (out - 0.9) * t ** 1.8;
      add(Math.cos(angle) * far, Math.sin(angle) * far, bead === BEADS ? thick * 0.72 : thick * (1 - 0.62 * Math.sin(t * Math.PI * 0.62)), BLEND);
    }
  for (const [angle, far, size] of DROPS) add(Math.cos(angle) * far, Math.sin(angle) * far, size, 0);
  return shape;
}

const ROOM = `float room(vec2 uv){ return smoothstep(1.06,.62,length(uv-.5)*${(2 * SPAN).toFixed(1)}); }\n`;
const STROKES = "26.";
const SHOW = `in vec2 uv; out vec4 o;
uniform sampler2D moved, shape; uniform float wave, px; uniform vec3 was[6], now[6];
${NOISE}
vec3 pick(bool isNow, float u){ float f=fract(u)*6.; int i=int(f), j=(i+1)%6; float m=smoothstep(.35,.65,fract(f)); return isNow ? mix(now[i],now[j],m) : mix(was[i],was[j],m); }
vec3 stroke(bool isNow, float id){ id=mod(id,${STROKES}); vec3 c=pick(isNow,(id+.5)/${STROKES}+(hash(vec2(id,3.7))-.5)*.13); float tone=(hash(vec2(id,9.1))-.5)*.34; return tone>0. ? mix(c,vec3(1.,.97,.9),tone*.9) : c*(1.+tone*.95); }
// Strokes of thick paint that wind in to the middle: each a ridge, lit on one side
vec3 paint(vec2 q, bool isNow, out float gloss){
  float r=length(q)+1e-4, th=atan(q.y,q.x);
  float b=(-(th+2.15*log(r+.32)+(soft(q*1.5+7.)-.5)*1.5)/6.28318+.47)*${STROKES}+(soft(q*2.2+2.)-.5)*1.5;
  float id=floor(b), f=fract(b), w=clamp(fwidth(b),.002,.5), k=hash(vec2(mod(id,${STROKES}),3.7));
  vec3 c=mix(stroke(isNow,id),stroke(isNow,id+1.),smoothstep(1.-w*1.2,1.,f));
  c*=.93+.12*smoothstep(0.,.55,f)-.10*smoothstep(.6,1.,f);
  float along=soft(vec2(r*5.+mod(id,${STROKES})*3.1,th*1.6+id));
  gloss=smoothstep(.10,.0,abs(f-.26-.08*k)-.045)*smoothstep(.50,.66,along)*step(.35,k)*smoothstep(.04,.25,r)*(1.-smoothstep(.1,.5,w));
  return c;
}
void main(){
  vec2 p=(uv-.5)*${(2 * SPAN).toFixed(1)}; float d=texture(shape,uv).x, e=px*2.4, a=smoothstep(e,-e,d);
  float shade=smoothstep(.10,-.07,texture(shape,uv+vec2(0,.018)).x)*.20;
  vec2 q=p+texture(moved,uv).xy*${(2 * SPAN).toFixed(1)}; float g0, g1;
  vec3 before=paint(q,false,g0), after=paint(q,true,g1);
  vec3 c=mix(before,after,smoothstep(0.,.02,wave*2.1-length(p)+(soft(p*3.+wave)-.5)*.5));
  // the round edge of thick liquid
  vec2 n=vec2(texture(shape,uv+vec2(.006,0)).x-texture(shape,uv-vec2(.006,0)).x,texture(shape,uv+vec2(0,.006)).x-texture(shape,uv-vec2(0,.006)).x);
  float lit=dot(normalize(n+1e-5),normalize(vec2(-.5,.86))), rim=smoothstep(-.075,0.,d), dip=smoothstep(.34,0.,length(p));
  c*=1.-rim*rim*.34*smoothstep(.35,-.9,lit); c=mix(c,vec3(1),rim*.20*smoothstep(.2,1.,lit)); c*=1.-.16*dip*dip;
  float shine=smoothstep(.014,0.,abs(d+.034)-.006)*smoothstep(.62,.96,lit)*smoothstep(.35,.6,noise(p*5.+3.))*smoothstep(.020,.034,length(n));
  c=mix(c,vec3(1),max(shine*.85,g1*.5));
  o=vec4(c*a+vec3(.07,.21,.21)*shade*(1.-a),a+shade*(1.-a));
}`;

/** The new color has reached the edge by here. */
const DONE = 2;
const AWAKE_MS = 6500;

function startSwirl(canvas: HTMLCanvasElement) {
  const kit = glKit(canvas);
  if (!kit) return null;
  const show = kit.program(SHOW);
  const fluid = startFluid(kit, { room: ROOM, middle: [0.5, 0.5], tight: 20 });
  const shape = kit.numbers(SHAPE_SIZE, splashShape());
  const still = lessMotion();
  let was = liquid.swirl.flatMap(rgb);
  let now = was;
  let wave = DONE;
  let pushes: Push[] = [];

  const draw = () => kit.show(show, { moved: fluid.moved(), shape, wave, px: 1 / canvas.width, "was[0]": was, "now[0]": now });
  const clock = ticker((dt) => {
    wave = Math.min(DONE, wave + dt);
    fluid.step(dt, pushes, 0.34);
    pushes = [];
    draw();
  });
  const turn = (by: number) => {
    fluid.turn(by);
    clock.wake(AWAKE_MS);
  };
  const stops = [fitCanvas(canvas, draw)];
  if (!still)
    stops.push(
      stirWith(canvas, (push) => {
        pushes.push(push);
        clock.wake(AWAKE_MS);
      }),
      onceSeen(canvas, 0.3, () => turn(6)),
    );
  return {
    still,
    blend(colors: string[]) {
      if (wave > 0.9) was = now;
      now = colors.flatMap(rgb);
      wave = still ? DONE : 0;
      if (still) draw();
      else turn(11);
    },
    stop() {
      clock.stop();
      stops.forEach((stop) => stop());
      kit.release();
    },
  };
}

const TOSS_MS = 680;
const TOSS_UP_PX = 110;

/** Throws a copy of the fruit from its button into the middle of the swirl. */
function toss(fruit: HTMLElement, into: HTMLElement, landed: () => void) {
  const from = fruit.getBoundingClientRect();
  const to = into.getBoundingClientRect();
  const copy = fruit.cloneNode(true) as HTMLElement;
  Object.assign(copy.style, { position: "fixed", left: "0", top: "0", width: `${from.width}px`, height: `${from.height}px`, zIndex: "45", pointerEvents: "none" });
  document.body.append(copy);
  const [x0, y0] = [from.left, from.top];
  const [x1, y1] = [to.left + (to.width - from.width) / 2, to.top + (to.height - from.height) / 2];
  const top = Math.min(y0, y1) - TOSS_UP_PX;
  play(
    TOSS_MS,
    (part) => {
      const t = part ** 1.25;
      const left = 1 - t;
      const x = left * left * x0 + left * t * (x0 + x1) + t * t * x1;
      const y = left * left * y0 + 2 * left * t * top + t * t * y1;
      const size = t < 0.6 ? 1 + t * 0.9 : 1.54 - (t - 0.6) * 3.2;
      copy.style.transform = `translate(${x}px, ${y}px) rotate(${t * 280}deg) scale(${size})`;
    },
    () => {
      copy.remove();
      landed();
    },
  );
}

/** On a computer the first three stand left of the swirl, the others right. */
const SPOTS = ["md:col-start-1 md:row-start-1", "md:col-start-1 md:row-start-2", "md:col-start-1 md:row-start-3", "md:col-start-3 md:row-start-1", "md:col-start-3 md:row-start-2", "md:col-start-3 md:row-start-3"];

export default function FruitSwirl() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const swirl = useRef<ReturnType<typeof startSwirl>>(null);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const stop = startNear(canvas.current!, () => {
      swirl.current = startSwirl(canvas.current!);
      still.current!.hidden = Boolean(swirl.current);
      return swirl.current?.stop;
    });
    return () => {
      stop();
      swirl.current = null;
      setPicked(null);
    };
  }, []);

  const pick = (fruit: (typeof liquid.fruits)[number], button: HTMLElement) => {
    const again = picked === fruit.id;
    setPicked(again ? null : fruit.id);
    const blend = () => swirl.current?.blend(again ? liquid.swirl : fruit.colors);
    if (again || !swirl.current || swirl.current.still) blend();
    else toss(button.querySelector("img")!, canvas.current!, blend);
  };

  return (
    <div className="relative mx-auto max-w-5xl">
      {/* The drawing keeps room for its splashes, so it's larger than it looks. */}
      <div className="relative mx-auto aspect-square w-full max-w-[420px] md:absolute md:left-1/2 md:top-1/2 md:w-[58%] md:max-w-[620px] md:-translate-1/2">
        <Image ref={still} src="/brand/mio-social-swirl.webp" alt="" fill sizes="(min-width: 768px) 620px, 100vw" className="object-contain" />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-pan-y" aria-hidden="true" />
      </div>
      <ul className="relative mx-auto grid max-w-md grid-cols-3 gap-4 sm:gap-6 md:pointer-events-none md:max-w-none md:grid-cols-[150px_1fr_150px] md:gap-y-9 md:py-8">
        {liquid.fruits.map((fruit, i) => (
          <li key={fruit.id} className={SPOTS[i]}>
            <button
              type="button"
              aria-pressed={picked === fruit.id}
              onClick={(e) => pick(fruit, e.currentTarget)}
              className="group pointer-events-auto flex w-full flex-col items-center gap-3 rounded-(--radius) p-2"
            >
              <span className="fruit-sticker flex aspect-square w-full max-w-[120px] items-center justify-center p-[16%] transition-shadow group-hover:shadow-(--shadow-lifted) group-aria-pressed:shadow-(--shadow-picked)">
                <Image src={`/fruit/${fruit.id}.webp`} alt="" width={320} height={320} sizes="96px" className="h-full w-full object-contain" />
              </span>
              <span className="font-heading text-lg">{fruit.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
