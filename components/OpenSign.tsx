"use client";

import { useSyncExternalStore } from "react";
import { hours } from "@/lib/mio-social";
import { DAY_NAMES, hoursLabel, mioNow, openStatus, SECOND, WEEK, type OpenStatus } from "@/lib/time";

// The server draws a neutral board and the browser reads the clock, so the two never differ.

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30 * SECOND);
  return () => clearInterval(id);
}

function useOpenStatus(): OpenStatus | null {
  const snap = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(openStatus()),
    () => "",
  );
  return snap ? (JSON.parse(snap) as OpenStatus) : null;
}

function useMioDay(): number | null {
  const snap = useSyncExternalStore(subscribe, () => String(mioNow().day), () => "");
  return snap ? Number(snap) : null;
}

/** The week's hours, with today's row picked out once the browser knows the day. */
export function HoursTable() {
  const today = useMioDay();
  return (
    <dl>
      {WEEK.map((d) => {
        const h = hours[d];
        const on = today === d;
        return (
          <div key={d} className={`flex items-center justify-between gap-4 rounded-full px-4 py-2.5 ${on ? "bg-strawberry-soft" : ""}`}>
            <dt className="font-bold">
              {DAY_NAMES[d]}
              {on && <span className="ml-2 text-sm font-extrabold text-strawberry-ink">today</span>}
            </dt>
            <dd className={`tabular-nums ${h ? "" : "text-ink-soft"}`}>{hoursLabel(h)}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** Open or closed in one small line, on a strawberry band. */
export function OpenChip() {
  const s = useOpenStatus();
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-sticker/10 px-4 py-2 font-bold" role="status" aria-live="polite">
      <span className={`h-2.5 w-2.5 rounded-full ${!s ? "bg-rim" : s.open ? "bg-kiwi" : "bg-mango"}`} aria-hidden="true" />
      {s ? `${s.headline} ${s.detail}` : " "}
    </span>
  );
}

/** The wooden easel they stand beside the trailer window, lettered in marker. As wide as what it stands in. */
export default function OpenSign() {
  const s = useOpenStatus();
  const closed = s?.open === false;

  return (
    <div className="@container relative" role="status" aria-live="polite">
      <svg viewBox="0 0 200 260" className="block w-full" aria-hidden="true">
        <defs>
          <linearGradient id="easel-wood" x1="0" x2="1">
            <stop offset="0" stopColor="var(--wood)" />
            <stop offset="1" stopColor="var(--wood-dark)" />
          </linearGradient>
        </defs>
        <path d="M36 0 H52 L28 258 H12 Z" fill="url(#easel-wood)" />
        <path d="M148 0 H164 L188 258 H172 Z" fill="url(#easel-wood)" />
        <rect x="30" y="196" width="140" height="10" rx="3" fill="var(--wood-dark)" />
        <rect x="22" y="10" width="156" height="176" rx="8" fill="var(--wood)" />
        <rect x="30" y="18" width="140" height="160" rx="4" fill="var(--sticker)" />
        <path d="M44 150 Q90 142 156 152" stroke="var(--marker-smudge)" strokeWidth="10" fill="none" strokeLinecap="round" />
      </svg>

      <div className="absolute inset-x-[16%] top-[8%] flex h-[60%] flex-col items-center justify-center text-center">
        <p className={`font-hand text-[14cqw] leading-[0.95] ${closed ? "text-strawberry-deep" : "text-teal-deep"}`}>{s ? `${s.headline}${s.open ? "!" : ""}` : "Hello!"}</p>
        <p className="mt-[2cqw] font-hand text-[9cqw] leading-tight text-ink">{s ? s.detail : "come say hi"}</p>
      </div>
    </div>
  );
}
