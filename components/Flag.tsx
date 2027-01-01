"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { fitCanvas, glKit, loadPicture } from "@/lib/gl";
import { lessMotion, onceSeen, play } from "@/lib/motion";

// The tall flag beside their trailer, one for each part of the menu. It catches the wind once, then hangs still.

const CLOTH = `in vec2 uv; out vec4 o; uniform sampler2D cloth; uniform float wind, time;
void main(){
  vec2 p=vec2(uv.x,(uv.y-.14)/.86); float away=smoothstep(.06,1.,p.x), w1=p.y*9.5-p.x*3.2+time, w2=p.y*17.+p.x*4.+time*1.35+1.;
  vec2 q=p; q.x+=(sin(w1)*.72+sin(w2)*.30)*.085*away*wind; q.y+=cos(w1)*.006*away*wind;
  float left=.055, right=.93-.04*sin(q.y*3.1), e=.004, top=.985-pow(clamp((q.x-left)/(right-left),0.,1.),2.3)*.115, low=.08+.075*q.x;
  float a=smoothstep(left-e*2.,left+e*2.,q.x)*smoothstep(right+e*2.,right-e*2.,q.x)*smoothstep(top+e,top-e,q.y)*smoothstep(low-e,low+e,q.y);
  float f=p.y*13.-p.x*7.+time, fold=cos(f)*.62+cos(f*1.9+p.x*5.+1.)*.38;
  vec3 c=texture(cloth,q).rgb*(1.+fold*.30*away*(.6+.4*wind)); c=mix(c,vec3(1),smoothstep(.55,1.,fold)*.26*away); c*=mix(.80,1.,smoothstep(left,left+.045,q.x));
  float across=(uv.x-.035)/.034, pole=step(0.,across)*step(across,1.)*step(uv.y,.9742);
  vec3 metal=across<.4?mix(vec3(.365,.447,.447),vec3(.933,.957,.949),across/.4):mix(vec3(.933,.957,.949),vec3(.235,.322,.322),(across-.4)/.6);
  o=vec4(mix(metal*pole,c,a),max(pole,a));
}`;

/** How each hangs in its picture, so the wind ends exactly there. */
const HANGS = { smoothies: 3.9, refreshers: 4.9, lemonades: 5.9, coffee: 6.9, specialty: 7.9, teas: 8.9 };
const AT_REST = 0.5;
const GUST_MS = 3000;

function startGust(canvas: HTMLCanvasElement, cloth: HTMLImageElement, hangs: number, done: () => void): (() => void) | void {
  const kit = glKit(canvas);
  if (!kit) return done();
  const paint = kit.program(CLOTH);
  const picture = kit.picture(cloth);
  const draw = (left: number) => kit.show(paint, { cloth: picture, time: hangs - left * 9.5, wind: AT_REST + left * 0.95 });
  const unfit = fitCanvas(canvas, () => draw(1));
  const end = play(GUST_MS, (part) => draw((1 - part) ** 2), done);
  return () => {
    end();
    unfit();
    kit.release();
  };
}

/** `of`: the part of the menu, by its id. As wide as what it stands in. */
export default function Flag({ of }: { of: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  /** Only while the wind blows. */
  const [cloth, setCloth] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (lessMotion()) return;
    return onceSeen(box.current!, 0.4, () => loadPicture(`/flags/${of}-cloth.webp`).then(setCloth, console.error));
  }, [of]);
  useEffect(() => {
    if (!cloth) return;
    const done = () => setCloth(null);
    return startGust(canvas.current!, cloth, HANGS[of as keyof typeof HANGS], done);
  }, [cloth, of]);

  return (
    <div ref={box} className="relative aspect-[10/33]" aria-hidden="true">
      <Image src={`/flags/${of}.webp`} alt="" fill sizes="190px" className={cloth ? "opacity-0" : ""} />
      {cloth && <canvas ref={canvas} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
