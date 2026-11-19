import { TIME_ZONE, hours, type WeekHours } from "@/lib/mio-social";
import { mioNow, to12h } from "@/lib/time";

// Pickup times for checkout, always on Mio's clock: every 15 minutes while the
// shop is open, starting 15 minutes from now today. Days with no times left
// aren't offered at all.

const STEP = 0.25; // 15 minutes
const LEAD = 0.25; // earliest pickup: 15 minutes from now
const DAYS_AHEAD = 3; // offer the next 3 open days

export type PickupDay = { key: string; label: string; date: string; long: string; slots: { value: string; label: string }[] };

function dateParts(date: Date) {
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...o }).format(date);
  return { weekday: fmt({ weekday: "long" }), short: fmt({ weekday: "short", month: "short", day: "numeric" }), iso: fmt({ year: "numeric", month: "2-digit", day: "2-digit" }) };
}

export function pickupDays(week: WeekHours = hours, now = new Date()): PickupDay[] {
  const { day, dec } = mioNow(now);
  const out: PickupDay[] = [];
  for (let i = 0; i < 8 && out.length < DAYS_AHEAD; i++) {
    const h = week[(day + i) % 7];
    if (!h) continue;
    let start = h.open;
    if (i === 0) start = Math.max(h.open, Math.ceil((dec + LEAD) / STEP) * STEP);
    const slots = [];
    for (let t = start; t <= h.close - STEP + 1e-9; t += STEP) slots.push({ value: t.toFixed(2), label: to12h(t) });
    if (!slots.length) continue;
    const parts = dateParts(new Date(now.getTime() + i * 86_400_000));
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : parts.weekday;
    out.push({ key: parts.iso, label, date: parts.short, long: i <= 1 ? label.toLowerCase() : parts.weekday, slots });
  }
  return out;
}
