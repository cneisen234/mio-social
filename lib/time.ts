// The shop's clock: always Mio's time, wherever the visitor is.

import { TIME_ZONE, hours, type DayHours } from "@/lib/mio-social";

export const SECOND = 1000;

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The days as the pages list them, Monday first. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** Mio's weekday (0 = Sunday) and decimal hour right now. */
export function mioNow(): { day: number; dec: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { day: DAY_SHORT.indexOf(get("weekday")), dec: Number(get("hour")) + Number(get("minute")) / 60 };
}

export const mioYear = () => new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, year: "numeric" }).format(new Date());

/** 14.5 → "2:30 pm", 10 → "10 am" */
function to12h(dec: number): string {
  const h = Math.floor(dec);
  const m = Math.round((dec - h) * 60);
  const hour = h % 12 || 12;
  const suffix = h >= 12 ? "pm" : "am";
  return m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "11 am – 6 pm" */
export const hoursLabel = (h: DayHours) => (h ? `${to12h(h.open)} – ${to12h(h.close)}` : "Closed");

export type OpenStatus = { open: boolean; headline: string; detail: string };

export function openStatus(): OpenStatus {
  const { day, dec } = mioNow();
  const today = hours[day];
  if (today && dec >= today.open && dec < today.close) {
    return { open: true, headline: "We’re open", detail: `till ${to12h(today.close)}` };
  }
  if (today && dec < today.open) {
    return { open: false, headline: "Opening soon", detail: `today at ${to12h(today.open)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const next = hours[d];
    if (next) {
      const when = i === 1 ? "tomorrow" : DAY_NAMES[d];
      return { open: false, headline: "Closed now", detail: `back ${when} at ${to12h(next.open)}` };
    }
  }
  return { open: false, headline: "Closed now", detail: "" };
}

/** The week's hours in short: consecutive days with the same hours share a row. */
export function hoursRows(): { days: string; time: string }[] {
  const rows: { start: number; end: number; time: string }[] = [];
  for (const d of WEEK) {
    const time = hoursLabel(hours[d]);
    const last = rows.at(-1);
    if (last?.time === time) last.end = d;
    else rows.push({ start: d, end: d, time });
  }
  return rows.map((r) => ({
    days: r.start === r.end ? DAY_SHORT[r.start] : `${DAY_SHORT[r.start]} – ${DAY_SHORT[r.end]}`,
    time: r.time,
  }));
}
