"use client";

import { useEffect, useRef } from "react";
import { onBoba, pourBoba } from "@/lib/boba";
import { fitCanvas, loadPicture } from "@/lib/gl";
import { bobaFlavors } from "@/lib/menu";
import { lessMotion, onceSeen, startNear, ticker } from "@/lib/motion";
import { ribbonEdge } from "@/lib/ribbon";

// The menu ends like the bottom of the cup: boba that falls, piles up on the footer's ribbon, and can be pushed around.

const PHONE_PX = 700;
const LAYERS = 2.3;
const GRAVITY = 0.42;
const SOLVE_ROUNDS = 7;
const AWAKE_MS = 900;
/** Slower than this, a pearl is at rest. In px a frame. */
const AT_REST = 0.5;
const FINGER_PX = 30;
const SETTLE_FRAMES = 900;

type Pearl = { x: number; y: number; wasX: number; wasY: number; r: number; flavor: string };

function startPile(canvas: HTMLCanvasElement, room: HTMLElement, pictures: Map<string, HTMLImageElement>) {
  const draw2d = canvas.getContext("2d")!;
  const still = lessMotion();
  const flavors = [...pictures.keys()];
  let width = 0;
  let floor = new Float32Array(1);
  let size = 0;
  let pearls: Pearl[] = [];
  const waiting: { flavor: string; at: number; spread: number }[] = [];
  let finger: { x: number; y: number } | null = null;

  const most = () => Math.round(((width / (2 * size)) * LAYERS) * 1.25);
  const floorAt = (x: number) => floor[Math.max(0, Math.min(floor.length - 1, Math.round(x)))];

  const drop = () => {
    for (const { flavor, at, spread } of waiting.splice(0, width < PHONE_PX ? 1 : 3)) {
      const r = size * (0.92 + Math.random() * 0.16);
      const x = at + (Math.random() - 0.5) * spread;
      const y = -r - Math.random() * 60;
      pearls.push({ x, y, wasX: x + (Math.random() - 0.5) * 2, wasY: y - 7, r, flavor });
    }
    if (pearls.length > most() * 1.3) pearls = pearls.slice(-Math.round(most() * 1.3));
  };
  const fall = () => {
    for (const p of pearls) {
      const [vx, vy] = [(p.x - p.wasX) * 0.99, (p.y - p.wasY) * 0.99];
      p.wasX = p.x;
      p.wasY = p.y;
      p.x += Math.max(-14, Math.min(14, vx));
      p.y += Math.max(-20, Math.min(20, vy)) + GRAVITY;
      if (!finger) continue;
      const [dx, dy] = [p.x - finger.x, p.y - finger.y];
      const far = Math.hypot(dx, dy) || 1;
      const push = (FINGER_PX + p.r - far) / far / 2;
      if (push > 0) {
        p.x += dx * push;
        p.y += dy * push;
      }
    }
  };
  /** Keeps them apart, and on top of the ribbon. */
  const solve = () => {
    const cell = size * 2.3;
    const cells = new Map<string, Pearl[]>();
    for (const p of pearls) {
      const key = `${Math.floor(p.x / cell)} ${Math.floor(p.y / cell)}`;
      cells.set(key, [...(cells.get(key) ?? []), p]);
    }
    for (const p of pearls) {
      const [column, row] = [Math.floor(p.x / cell), Math.floor(p.y / cell)];
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (const q of cells.get(`${column + i} ${row + j}`) ?? []) {
            const [dx, dy] = [q.x - p.x, q.y - p.y];
            const far = Math.hypot(dx, dy);
            if (q === p || !far || far >= p.r + q.r) continue;
            const apart = ((p.r + q.r - far) / far) * 0.25;
            p.x -= dx * apart;
            p.y -= dy * apart;
            q.x += dx * apart;
            q.y += dy * apart;
          }
      p.x = Math.max(p.r, Math.min(width - p.r, p.x));
      const ground = floorAt(p.x) - p.r + 2;
      if (p.y > ground) {
        p.y = ground;
        p.x -= (p.x - p.wasX) * 0.5;
      }
    }
  };
  /** Moves everything one frame on. True while something still moves. */
  const step = () => {
    drop();
    fall();
    for (let i = 0; i < SOLVE_ROUNDS; i++) solve();
    let moving = 0;
    for (const p of pearls) {
      if (Math.hypot(p.x - p.wasX, p.y - p.wasY) >= AT_REST) moving++;
      else {
        p.wasX = p.x - (p.x - p.wasX) * 0.5;
        p.wasY = p.y - (p.y - p.wasY) * 0.5;
      }
    }
    return Boolean(waiting.length || finger || moving > pearls.length * 0.03);
  };
  const draw = () => {
    draw2d.clearRect(0, 0, canvas.width, canvas.height);
    for (const { x, y, r, flavor } of pearls) draw2d.drawImage(pictures.get(flavor)!, x - r, y - r, 2 * r, 2 * r);
  };
  const clock = ticker(() => {
    if (step()) clock.wake(AWAKE_MS);
    draw();
  });
  const go = () => {
    if (!still) return clock.wake(AWAKE_MS);
    for (let i = 0; i < SETTLE_FRAMES && (step() || i < AWAKE_MS / 10); i++);
    draw();
  };

  const point = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    finger = { x: e.clientX - box.left, y: e.clientY - box.top };
    clock.wake(AWAKE_MS);
  };
  const leave = () => {
    finger = null;
  };
  if (!still) {
    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("pointerleave", leave);
  }
  const stops = [
    fitCanvas(canvas, (wide, tall, sharp) => {
      for (const p of pearls) p.x = p.wasX = (p.x / width) * wide;
      width = wide;
      size = wide < PHONE_PX ? 14 : 20;
      const ground = room.clientHeight;
      floor = ribbonEdge(wide, tall - ground, true).map((y) => y + ground);
      draw2d.setTransform(sharp, 0, 0, sharp, 0, 0);
      go();
    }),
    onceSeen(canvas, 0.3, () => {
      waiting.push(...Array.from({ length: most() }, (_, i) => ({ flavor: flavors[i % flavors.length], at: width / 2, spread: width * 0.96 })));
      go();
    }),
    onBoba((flavor, at) => {
      const phone = width < PHONE_PX;
      waiting.push(...Array.from({ length: phone ? 14 : 30 }, () => ({ flavor, at, spread: phone ? 90 : 170 })));
      go();
    }),
  ];
  return () => {
    clock.stop();
    stops.forEach((stop) => stop());
    canvas.removeEventListener("pointermove", point);
    canvas.removeEventListener("pointerleave", leave);
  };
}

/** Stands at the end of a page. Its drawing reaches down over the footer's ribbon. */
export default function BobaPile() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<HTMLDivElement>(null);
  useEffect(() => {
    return startNear(canvas.current!, () => {
      let gone = false;
      let stop: (() => void) | undefined;
      Promise.all(bobaFlavors.map(async ({ id }) => [id, await loadPicture(`/boba/${id}.webp`)] as const)).then((pictures) => {
        if (!gone) stop = startPile(canvas.current!, room.current!, new Map(pictures));
      }, console.error);
      return () => {
        gone = true;
        stop?.();
      };
    });
  }, []);
  return (
    <div ref={room} className="relative z-10 h-[140px] md:h-[170px]">
      <canvas ref={canvas} className="absolute inset-x-0 top-0 h-[calc(100%+max(88px,9.17vw))] w-full touch-pan-y" aria-hidden="true" />
    </div>
  );
}

/** One flavor on the menu. Pressing it pours some into the pile. */
export function BobaButton({ id, name }: { id: string; name: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        pourBoba(id, box.left + box.width / 2);
      }}
      className="group flex w-full flex-col items-center gap-2 rounded-(--radius-field) p-1 font-bold leading-tight"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 4 KB, and the pile uses the same file */}
      <img src={`/boba/${id}.webp`} alt="" width={56} height={56} className="h-14 w-14 rounded-full transition-shadow group-hover:shadow-(--shadow-lifted)" />
      {name}
    </button>
  );
}
