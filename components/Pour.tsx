"use client";

import { type ReactNode, useEffect, useRef } from "react";
import liquid from "@/data/liquid.json";
import { fitCanvas, glKit, NOISE, rgb } from "@/lib/gl";
import { lessMotion, onceSeen, play, startNear } from "@/lib/motion";

// Two pours come in from either side and turn into one swirl around what stands in the middle.

const ALONG = `in vec2 p; in vec2 along; out vec2 at; uniform vec2 size; void main(){ at=along; vec2 c=p/size*2.-1.; gl_Position=vec4(c.x,-c.y,0,1); }`;
const SHOW = `in vec2 at; out vec4 o; uniform float head, thick, shade, seed; uniform vec3 top, middle, low; ${NOISE}
void main(){
  float s=at.x, v=at.y, edge=.80+(noise(vec2(s/150.,seed))-.5)*.26*(v>0.?1.:-1.);
  float round=thick*.575, over=max(0.,s-(head-round))/round, d=length(vec2(over,v/edge)), px=fwidth(v)*1.3, there=smoothstep(0.,2.,head-1.);
  if(shade>.5){ float a=smoothstep(1.3,.75,d)*.30*there; o=vec4(vec3(.07,.21,.21)*a,a); return; }
  float a=smoothstep(1.+px,1.-px,d)*there; if(a<.002) discard;
  float w=v/edge, lane=w*2.6+(soft(vec2(s/260.+seed,w*.8))-.5)*2.8+over*over*.5, id=floor(lane), f=fract(lane);
  float pos=clamp((w+1.)*.5+(hash(vec2(id,seed))-.5)*.35,0.,1.);
  vec3 c=pos<.5?mix(top,middle,smoothstep(.15,.45,pos)):mix(middle,low,smoothstep(.55,.85,pos));
  float tone=(hash(vec2(id,seed+7.))-.5)*.3; c=tone>0.?mix(c,vec3(1.,.97,.9),tone):c*(1.+tone);
  c*=.94+.10*smoothstep(0.,.6,f)-.10*smoothstep(.72,1.,f);
  c*=mix(vec3(1),vec3(.86,.66,.70),pow(max(0.,w),3.)*smoothstep(.4,1.,d)); c=mix(c,vec3(1),.16*smoothstep(-.3,-.95,w));
  c=mix(c,vec3(1),.80*smoothstep(.060,0.,abs(w+.62)-.045)*smoothstep(.46,.60,noise(vec2(s/150.,seed+2.)))*(1.-over));
  c=mix(c,vec3(1),.35*smoothstep(.04,0.,abs(w+.36)-.012)*smoothstep(.55,.66,noise(vec2(s/90.,seed+5.))));
  o=vec4(c*a,a);
}`;

const PHONE_PX = 720;
const STEPS = 420;
const TURNS = 1.22 * Math.PI;
/** The strip is this much wider than the pour, to leave room for its uneven edge. */
const SPARE = 1.35;
const POUR_MS = 2600;
const SIDES = [
  { from: Math.PI, seed: 1.3, colors: liquid.pours[0].map(rgb) },
  { from: 0, seed: 6.1, colors: liquid.pours[1].map(rgb) },
];

function startPour(canvas: HTMLCanvasElement): (() => void) | undefined {
  const kit = glKit(canvas);
  if (!kit) return;
  const { gl } = kit;
  const paint = kit.program(SHOW, ALONG);
  const buffers = SIDES.map(kit.buffer);
  let size = [1, 1];
  let thick = 0;
  let lengths = [0, 0];
  let poured = lessMotion() ? 1 : 0;

  const draw = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const shade of [1, 0])
      SIDES.forEach(({ seed, colors: [top, middle, low] }, i) => {
        paint({ size, thick, shade, seed, top, middle, low, head: poured * (lengths[i] + thick) });
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
        gl.enableVertexAttribArray(0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * (STEPS + 1));
      });
  };

  /** One pour's path: in from its side, then round the middle, closer each step. */
  const path = (from: number, width: number, height: number) => {
    const phone = width < PHONE_PX;
    const [rx, ry] = phone ? [width * 0.4, width * 0.37] : [Math.min(width * 0.27, 390), Math.min(width * 0.19, 250)];
    return Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      const angle = from - t * TURNS;
      const wide = (1 - t) ** 2.6;
      const close = 0.3 * t * t;
      return [width / 2 + Math.cos(angle) * rx * (1 + (width / 2 / rx - 0.72) * wide - close), height / 2 + Math.sin(angle) * ry * (1 + (phone ? 1 : 0.55) * wide - close)];
    });
  };
  const lay = (width: number, height: number) => {
    size = [width, height];
    thick = width < PHONE_PX ? 58 : Math.min(128, width * 0.096);
    const half = (thick / 2) * SPARE;
    lengths = SIDES.map(({ from }, side) => {
      const points = path(from, width, height);
      let far = 0;
      const strip = points.flatMap(([x, y], i) => {
        const [bx, by] = points[Math.max(0, i - 1)];
        const [nx, ny] = points[Math.min(STEPS, i + 1)];
        far += Math.hypot(x - bx, y - by);
        const long = Math.hypot(nx - bx, ny - by);
        const [ox, oy] = [((ny - by) / long) * half, (-(nx - bx) / long) * half];
        return [x + ox, y + oy, far, -SPARE, x - ox, y - oy, far, SPARE];
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[side]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
      return far;
    });
    draw();
  };

  const stops = [fitCanvas(canvas, lay)];
  if (!poured)
    stops.push(
      onceSeen(canvas, 0.3, () =>
        stops.push(
          play(POUR_MS, (part) => {
            poured = 1 - (1 - part) ** 2.4;
            draw();
          }),
        ),
      ),
    );
  return () => {
    stops.forEach((stop) => stop());
    kit.release();
  };
}

export default function Pour({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => startNear(ref.current!, () => startPour(ref.current!)), []);
  return (
    <div className="relative left-1/2 flex h-[420px] w-screen -translate-x-1/2 items-center justify-center md:h-[700px]">
      <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="relative w-[62vw] max-w-[540px] -rotate-[1.2deg]">{children}</div>
    </div>
  );
}
