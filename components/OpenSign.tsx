"use client";

import { useSyncExternalStore } from "react";
import { hours } from "@/lib/mio-social";
import { DAY_NAMES, hoursLabel, hoursRows, mioNow, openStatus, SECOND, WEEK, type OpenStatus } from "@/lib/time";

// The server draws a neutral board and the browser reads the clock, so the two never differ.

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30 * SECOND);
  return () => clearInterval(id);
}

/** Open or closed on Mio's clock. `null` until the browser has read it. */
export function useOpenStatus(): OpenStatus | null {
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

const LOOKS = {
  plain: { board: 226, tall: 338, text: "h-[62%]" },
  hours: { board: 296, tall: 440, text: "h-[56%]" },
};

/** The wooden easel they stand beside the trailer window, lettered in marker. As wide as what it stands in. `hours`: taller, with the week's hours under it. */
export default function OpenSign({ look = "plain" }: { look?: keyof typeof LOOKS }) {
  const s = useOpenStatus();
  const closed = s?.open === false;
  const { board, tall, text } = LOOKS[look];

  return (
    <div className="@container relative" role="status" aria-live="polite">
      <svg viewBox={`0 0 260 ${tall}`} className="block w-full" aria-hidden="true">
        <defs>
          <linearGradient id="easel-wood" x1="0" x2="1">
            <stop offset="0" stopColor="var(--wood-lit)" />
            <stop offset="0.55" stopColor="var(--wood)" />
            <stop offset="1" stopColor="var(--wood-dark)" />
          </linearGradient>
        </defs>
        <ellipse cx="130" cy={tall - 10} rx="122" ry="8" fill="var(--ink)" opacity="0.2" />
        <path d={`M74 40 H96 L82 ${tall - 34} H67Z M164 40 H186 L194 ${tall - 34} H179Z`} fill="var(--wood-back)" />
        <path d={`M30 4 H50 L34 ${tall - 8} H16Z M210 4 H230 L244 ${tall - 8} H226Z`} fill="url(#easel-wood)" />
        <rect x="16" y={board + 26} width="228" height="13" rx="2" fill="url(#easel-wood)" />
        <rect x="20" y="10" width="220" height={board} rx="6" fill="url(#easel-wood)" />
        <rect x="32" y="22" width="196" height={board - 24} rx="2" fill="var(--sticker)" />
        <path d={`M150 22 H228 V${board - 60} L70 ${board - 2} H40Z`} fill="var(--marker-smudge)" opacity="0.5" />
      </svg>

      <div className={`absolute inset-x-[13%] top-[6%] flex ${text} flex-col items-center justify-center text-center font-hand`}>
        <p className={`text-[17.5cqw] leading-[0.92] ${closed ? "text-strawberry-deep" : "text-teal-deep"}`}>{s ? `${s.headline}${s.open ? "!" : ""}` : "Hello!"}</p>
        <p className="mt-[2cqw] text-[10.5cqw] leading-tight text-ink">{s ? s.detail : "come say hi"}</p>
        {look === "hours" &&
          hoursRows().map((r) => (
            <p key={r.days} className="mt-[1.5cqw] whitespace-nowrap text-[7.2cqw] leading-tight text-strawberry-ink">
              {r.days}: {r.time}
            </p>
          ))}
      </div>
    </div>
  );
}
