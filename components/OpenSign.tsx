"use client";

import { useSyncExternalStore } from "react";
import { openStatus, mioNow, to12h, DAY_NAMES, type OpenStatus } from "@/lib/time";
import { hours } from "@/lib/mio-social";

// Live open/closed, always on Mio's time. The server renders a neutral board
// and the browser fills it in, so the clock can't cause a hydration mismatch.

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

export function useOpenStatus(): OpenStatus | null {
  const snap = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(openStatus()),
    () => "",
  );
  return snap ? (JSON.parse(snap) as OpenStatus) : null;
}

/** Mio's weekday right now (0 = Sunday), or null before hydration. */
function useMioDay(): number | null {
  const snap = useSyncExternalStore(subscribe, () => String(mioNow().day), () => "");
  return snap ? Number(snap) : null;
}

/** The week's hours, with today's row picked out once the browser knows the day. */
export function HoursTable({ className = "" }: { className?: string }) {
  const today = useMioDay();
  const order = [1, 2, 3, 4, 5, 6, 0]; // Monday first
  return (
    <dl className={className}>
      {order.map((d) => {
        const h = hours[d];
        const on = today === d;
        return (
          <div
            key={d}
            className="flex items-center justify-between gap-4 rounded-full px-4 py-2.5"
            style={{ background: on ? "var(--strawberry-soft)" : undefined }}
          >
            <dt className="font-bold">
              {DAY_NAMES[d]}
              {on ? (
                <span className="ml-2 text-sm font-extrabold" style={{ color: "var(--strawberry-ink)" }}>
                  today
                </span>
              ) : null}
            </dt>
            <dd className="tabular-nums" style={{ color: h ? "var(--ink)" : "var(--ink-soft)" }}>
              {h ? `${to12h(h.open)} – ${to12h(h.close)}` : "Closed"}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** A small live open/closed line, for page headers. */
export function OpenChip({ className = "" }: { className?: string }) {
  const s = useOpenStatus();
  return (
    <span className={`inline-flex items-center gap-2 font-bold ${className}`} role="status" aria-live="polite">
      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{ background: !s ? "var(--rim)" : s.open ? "var(--kiwi)" : "var(--mango)" }}
        aria-hidden="true"
      />
      {s ? `${s.headline} ${s.detail}`.replace("!", "") : " "}
    </span>
  );
}

/**
 * Mio Social's open sign: the wooden A-frame easel they stand beside the
 * trailer window, its white board lettered in pink and teal marker.
 */
export default function OpenSign({ className = "" }: { className?: string }) {
  const s = useOpenStatus();
  const open = s?.open ?? false;
  const ink = !s ? "var(--teal-deep)" : open ? "var(--teal-deep)" : "var(--strawberry-deep)";

  return (
    // A size container: the lettering scales with the sign, never the screen.
    <div
      className={`@container ${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} ${className}`}
      role="status"
      aria-live="polite"
    >
      {/* the easel: two wooden legs and a crossbar, drawn behind the board */}
      <svg viewBox="0 0 200 260" className="block w-full" aria-hidden="true">
        <defs>
          <linearGradient id="easel-wood" x1="0" x2="1">
            <stop offset="0" stopColor="#D8B07A" />
            <stop offset="1" stopColor="#C49560" />
          </linearGradient>
        </defs>
        <path d="M36 0 H52 L28 258 H12 Z" fill="url(#easel-wood)" />
        <path d="M148 0 H164 L188 258 H172 Z" fill="url(#easel-wood)" />
        <rect x="30" y="196" width="140" height="10" rx="3" fill="#C49560" />
        {/* the board in its frame */}
        <rect x="22" y="10" width="156" height="176" rx="8" fill="#D8B07A" />
        <rect x="30" y="18" width="140" height="160" rx="4" fill="#FFFFFF" />
        {/* a faint marker smudge, like a well-used whiteboard */}
        <path d="M44 150 Q90 142 156 152" stroke="rgba(18,54,54,0.06)" strokeWidth="10" fill="none" strokeLinecap="round" />
      </svg>

      {/* the lettering, set in HTML so it stays crisp and readable */}
      <div className="absolute inset-x-[16%] top-[8%] flex h-[60%] flex-col items-center justify-center text-center">
        <p className="font-hand text-[14cqw] leading-[0.95]" style={{ color: ink }}>
          {s ? s.headline : "Hello!"}
        </p>
        <p className="font-hand mt-[2cqw] text-[9cqw] leading-tight" style={{ color: "var(--ink)" }}>
          {s ? s.detail : "come say hi"}
        </p>
      </div>
    </div>
  );
}
