"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import Cup from "@/components/Cup";
import { useBag, type BagLine } from "./BagProvider";
import { findBoba, findDrink, money, unitCents, MI_SALES_TAX } from "@/lib/store";
import { pickupDays, type PickupDay } from "@/lib/pickup";
import { shop } from "@/lib/mio-social";

// DEMO CHECKOUT (code-only note): it behaves like a real one (pickup time,
// details, card form, tax, confirmation) but nothing is charged, sent or
// stored. Card fields live only in this component's state and are cleared on
// submit. Any card that passes the standard checks goes through, except
// 4000 0000 0000 0002, which declines (Stripe's own test-card behavior).

/* ---------- pickup times, on Mio's clock (filled in after hydration) ---------- */

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}
function usePickupDays(): PickupDay[] | null {
  const snap = useSyncExternalStore(subscribe, () => JSON.stringify(pickupDays()), () => "");
  return snap ? (JSON.parse(snap) as PickupDay[]) : null;
}

/* ---------- card checks ---------- */

const digits = (v: string) => v.replace(/\D/g, "");
function luhn(num: string) {
  let sum = 0;
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i]);
    if (i % 2) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return num.length >= 13 && sum % 10 === 0;
}
const formatCard = (v: string) => digits(v).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
const formatExpiry = (v: string) => {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};
const formatPhone = (v: string) => {
  const d = digits(v).slice(0, 10);
  if (d.length > 6) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length > 3) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return d;
};

type Fields = { name: string; phone: string; email: string; card: string; expiry: string; cvc: string; zip: string };
type Errors = Partial<Record<keyof Fields | "pickup", string>>;
type Placed = { number: string; first: string; when: string; lines: BagLine[]; totalCents: number };

const EMPTY_FIELDS: Fields = { name: "", phone: "", email: "", card: "", expiry: "", cvc: "", zip: "" };

export default function Checkout() {
  const bag = useBag();
  const days = usePickupDays();
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [f, setF] = useState<Fields>(EMPTY_FIELDS);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "processing">("idle");
  const [declined, setDeclined] = useState(false);
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const day = days?.find((d) => d.key === dayKey) ?? days?.[0] ?? null;
  const taxCents = Math.round(bag.subtotalCents * MI_SALES_TAX);
  const totalCents = bag.subtotalCents + taxCents;

  const set = (k: keyof Fields, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
    if (declined && (k === "card" || k === "expiry" || k === "cvc")) setDeclined(false);
  };

  function validate(): Errors {
    const e: Errors = {};
    if (!day || !slot || !day.slots.some((s) => s.value === slot)) e.pickup = "Pick a pickup time.";
    if (f.name.trim().length < 2) e.name = "Enter your name.";
    if (digits(f.phone).length !== 10) e.phone = "Enter a 10-digit phone number.";
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Check your email address.";
    if (!luhn(digits(f.card))) e.card = "Check your card number.";
    const [mm, yy] = [Number(digits(f.expiry).slice(0, 2)), Number(digits(f.expiry).slice(2, 4))];
    const now = new Date();
    const expired = 2000 + yy < now.getFullYear() || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1);
    if (digits(f.expiry).length !== 4 || mm < 1 || mm > 12) e.expiry = "Use MM / YY.";
    else if (expired) e.expiry = "This card has expired.";
    if (!/^\d{3,4}$/.test(digits(f.cvc))) e.cvc = "3 or 4 digits.";
    if (digits(f.zip).length !== 5) e.zip = "5-digit ZIP.";
    return e;
  }

  function placeOrder(ev?: React.FormEvent) {
    ev?.preventDefault();
    if (status === "processing") return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      // jump to the first thing to fix
      const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-error='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus({ preventScroll: true });
      return;
    }
    setStatus("processing");
    setDeclined(false);
    const willDecline = digits(f.card) === "4000000000000002";
    setTimeout(() => {
      setStatus("idle");
      if (willDecline) {
        setDeclined(true);
        setF((p) => ({ ...p, card: "", expiry: "", cvc: "" }));
        return;
      }
      const slotLabel = day!.slots.find((s) => s.value === slot)!.label;
      setPlaced({
        number: `MS-${Math.floor(1000 + Math.random() * 9000)}`,
        first: f.name.trim().split(/\s+/)[0],
        when: `${day!.long} at ${slotLabel}`,
        lines: bag.lines,
        totalCents,
      });
      setF(EMPTY_FIELDS); // card details never outlive the order
      bag.clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1400);
  }

  if (placed) return <Confirmation placed={placed} />;

  if (bag.count === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <Cup look={{ top: "#FFFFFF", bottom: "#FFFFFF", lid: "flat" }} className="h-40 w-auto opacity-80" />
        <h1 className="mt-6 text-[2.6rem] lowercase">your bag is empty</h1>
        <p className="mt-2 text-lg" style={{ color: "var(--ink-soft)" }}>
          Add a drink or two, then come back to check out.
        </p>
        <Link href="/order" className="btn btn-berry mt-8">
          Back to the menu
        </Link>
      </div>
    );
  }

  const placeLabel = status === "processing" ? "Placing order…" : `Place order · ${money(totalCents)}`;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 md:pt-12">
      <Link href="/order" className="link text-base">
        ← Back to the menu
      </Link>
      <h1 className="mt-4 text-[clamp(2.6rem,6vw,4rem)] lowercase">checkout</h1>

      {/* phones: the order summary folds away above the form */}
      <div className="sticker mt-6 lg:hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
          aria-expanded={summaryOpen}
          onClick={() => setSummaryOpen((v) => !v)}
        >
          <span className="font-[family-name:var(--font-sniglet)] text-lg">
            {summaryOpen ? "Hide" : "Show"} your order ({bag.count})
          </span>
          <span className="flex items-center gap-2 text-lg font-extrabold tabular-nums">
            {money(totalCents)}
            <svg viewBox="0 0 24 24" className={`h-5 w-5 transition-transform ${summaryOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>
        {summaryOpen ? (
          <div className="border-t px-5 pb-5 pt-2" style={{ borderColor: "var(--rim)" }}>
            <Summary lines={bag.lines} subtotal={bag.subtotalCents} tax={taxCents} total={totalCents} />
          </div>
        ) : null}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[1fr_380px] lg:gap-8">
        <form ref={formRef} onSubmit={placeOrder} noValidate className="flex flex-col gap-6">
          {/* ---------- pickup ---------- */}
          <section className="sticker p-5 sm:p-7" aria-labelledby="pickup-h">
            <h2 id="pickup-h" className="text-[1.9rem] lowercase">
              pickup
            </h2>
            <p className="mt-1" style={{ color: "var(--ink-soft)" }}>
              {shop.address}, {shop.cityStateZip}
            </p>
            {days === null ? (
              <p className="mt-5" style={{ color: "var(--ink-soft)" }}>
                Loading pickup times…
              </p>
            ) : (
              <div data-error={errors.pickup ? "true" : undefined} tabIndex={-1} className="outline-none">
                <div className="mt-5 grid grid-cols-3 gap-2" role="group" aria-label="Pickup day">
                  {days.map((d) => {
                    const on = day?.key === d.key;
                    return (
                      <button
                        key={d.key}
                        type="button"
                        aria-pressed={on}
                        aria-label={`${d.label}, ${d.date}`}
                        onClick={() => {
                          setDayKey(d.key);
                          setSlot(null);
                        }}
                        className="flex flex-col items-center rounded-2xl px-2 py-2.5 transition-colors"
                        style={{ background: on ? "var(--ink)" : "var(--badge)", color: on ? "var(--bone)" : "var(--ink)" }}
                      >
                        <span className="font-[family-name:var(--font-sniglet)] text-[1.05rem]">{d.label}</span>
                        <span className="text-sm opacity-80">{d.date}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-5 font-bold">Pickup time</p>
                <div className="mt-2 grid max-h-[232px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4" role="group" aria-label="Pickup time">
                  {day?.slots.map((s) => {
                    const on = slot === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          setSlot(s.value);
                          setErrors((e) => ({ ...e, pickup: undefined }));
                        }}
                        className="min-h-11 rounded-full px-2 text-[0.95rem] font-bold tabular-nums transition-colors"
                        style={{
                          background: on ? "var(--strawberry-deep)" : "var(--badge)",
                          color: on ? "#fff" : "var(--ink)",
                        }}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
                {errors.pickup ? <FieldError id="pickup-err">{errors.pickup}</FieldError> : null}
              </div>
            )}
          </section>

          {/* ---------- details ---------- */}
          <section className="sticker p-5 sm:p-7" aria-labelledby="details-h">
            <h2 id="details-h" className="text-[1.9rem] lowercase">
              your details
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Name" name="name" value={f.name} error={errors.name} onChange={(v) => set("name", v)} autoComplete="name" className="sm:col-span-2" />
              <Field label="Phone" name="phone" type="tel" inputMode="tel" value={f.phone} error={errors.phone} onChange={(v) => set("phone", formatPhone(v))} autoComplete="tel-national" />
              <Field label="Email (optional)" name="email" type="email" inputMode="email" value={f.email} error={errors.email} onChange={(v) => set("email", v)} autoComplete="email" />
            </div>
          </section>

          {/* ---------- payment ---------- */}
          <section className="sticker p-5 sm:p-7" aria-labelledby="pay-h">
            <h2 id="pay-h" className="text-[1.9rem] lowercase">
              payment
            </h2>
            {declined ? (
              <p className="mt-4 rounded-2xl px-4 py-3 font-bold" role="alert" style={{ background: "var(--strawberry-soft)", color: "var(--strawberry-ink)" }}>
                Your card was declined. Try another card.
              </p>
            ) : null}
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field label="Card number" name="cc-number" inputMode="numeric" value={f.card} error={errors.card} onChange={(v) => set("card", formatCard(v))} autoComplete="cc-number" placeholder="1234 5678 9012 3456" className="col-span-2 sm:col-span-4" />
              <Field label="Expires" name="cc-exp" inputMode="numeric" value={f.expiry} error={errors.expiry} onChange={(v) => set("expiry", formatExpiry(v))} autoComplete="cc-exp" placeholder="MM / YY" />
              <Field label="CVC" name="cc-csc" inputMode="numeric" value={f.cvc} error={errors.cvc} onChange={(v) => set("cvc", digits(v).slice(0, 4))} autoComplete="cc-csc" placeholder="123" />
              <Field label="ZIP" name="postal-code" inputMode="numeric" value={f.zip} error={errors.zip} onChange={(v) => set("zip", digits(v).slice(0, 5))} autoComplete="postal-code" placeholder="48647" className="col-span-2" />
            </div>
          </section>

          {/* phones: place the order at the end of the form */}
          <button type="submit" className="btn btn-berry w-full !min-h-14 !text-lg lg:hidden" disabled={status === "processing"} aria-busy={status === "processing"}>
            {status === "processing" ? <Spinner /> : null}
            {placeLabel}
          </button>
        </form>

        {/* bigger screens: the summary stays beside the form */}
        <aside className="sticker sticky top-[96px] hidden p-6 lg:block" aria-label="Your order">
          <h2 className="text-[1.9rem] lowercase">your order</h2>
          <div className="mt-2">
            <Summary lines={bag.lines} subtotal={bag.subtotalCents} tax={taxCents} total={totalCents} />
          </div>
          <button type="button" onClick={() => placeOrder()} className="btn btn-berry mt-5 w-full !min-h-14 !text-lg" disabled={status === "processing"} aria-busy={status === "processing"}>
            {status === "processing" ? <Spinner /> : null}
            {placeLabel}
          </button>
        </aside>
      </div>
    </div>
  );
}

/* ---------- pieces ---------- */

function Summary({ lines, subtotal, tax, total }: { lines: BagLine[]; subtotal: number; tax: number; total: number }) {
  return (
    <>
      <ul className="divide-y" style={{ borderColor: "var(--rim)" }}>
        {lines.map((l) => {
          const found = findDrink(l.drinkId);
          if (!found) return null;
          const flavor = findBoba(l.bobaId);
          return (
            <li key={l.key} className="flex items-center gap-3 py-3" style={{ borderColor: "var(--rim)" }}>
              <span className="flex h-14 w-12 shrink-0 items-end justify-center rounded-xl pt-0.5" style={{ background: `color-mix(in srgb, ${found.drink.look.top} 22%, white)` }}>
                <Cup look={{ ...found.drink.look, boba: flavor?.color }} className="h-full w-auto" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-tight">
                  {l.qty} × {found.drink.name}
                </span>
                {flavor ? (
                  <span className="block text-sm" style={{ color: "var(--ink-soft)" }}>
                    {flavor.name} boba
                  </span>
                ) : null}
              </span>
              <span className="font-bold tabular-nums">{money(unitCents(found.drink, l.bobaId) * l.qty)}</span>
            </li>
          );
        })}
      </ul>
      <dl className="mt-2 space-y-1.5 border-t pt-3" style={{ borderColor: "var(--rim)" }}>
        <div className="flex justify-between">
          <dt style={{ color: "var(--ink-soft)" }}>Subtotal</dt>
          <dd className="tabular-nums">{money(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt style={{ color: "var(--ink-soft)" }}>Michigan sales tax (6%)</dt>
          <dd className="tabular-nums">{money(tax)}</dd>
        </div>
        <div className="flex justify-between pt-1 text-xl font-extrabold">
          <dt>Total</dt>
          <dd className="tabular-nums">{money(total)}</dd>
        </div>
      </dl>
    </>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  className = "",
  ...rest
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "name">) {
  const id = `f-${name}`;
  const desc = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-bold">
        {label}
      </label>
      <input
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={desc}
        className="field"
        {...rest}
      />
      {error ? (
        <FieldError id={`${id}-err`}>{error}</FieldError>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm" style={{ color: "var(--ink-soft)" }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm font-bold" style={{ color: "var(--strawberry-ink)" }}>
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5h2v7h-2Zm0 9h2v2h-2Z" />
      </svg>
      {children}
    </p>
  );
}

function Spinner() {
  return <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-white/40 border-t-white" aria-hidden="true" />;
}

/* ---------- the confirmation ---------- */

function Confirmation({ placed }: { placed: Placed }) {
  return (
    <div className="mx-auto max-w-xl px-4 pb-24 pt-12 text-center md:pt-16">
      {/* a check inside a ring of the swirl's four colors */}
      <div
        className="rise-in mx-auto flex h-28 w-28 items-center justify-center rounded-full p-[10px]"
        style={{ background: "conic-gradient(var(--strawberry) 0 25%, var(--peel) 0 50%, var(--mango) 0 75%, var(--teal) 0)" }}
        aria-hidden="true"
      >
        <span className="flex h-full w-full items-center justify-center rounded-full bg-white">
          <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="var(--strawberry-deep)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      </div>
      <h1 className="rise-in rise-in-2 mt-6 text-[clamp(2.6rem,7vw,3.8rem)] lowercase">
        thanks, <span className="normal-case">{placed.first}</span>!
      </h1>
      <p className="rise-in rise-in-3 mt-3 text-lg">
        Your order is in. Pick it up <strong>{placed.when}</strong> at {shop.address}, Mio.
      </p>
      <p className="rise-in rise-in-3 mt-1 font-bold" style={{ color: "var(--ink-soft)" }}>
        Order {placed.number}
      </p>

      <div className="sticker rise-in rise-in-4 mt-8 p-5 text-left sm:p-6">
        <ul className="divide-y" style={{ borderColor: "var(--rim)" }}>
          {placed.lines.map((l) => {
            const found = findDrink(l.drinkId);
            if (!found) return null;
            const flavor = findBoba(l.bobaId);
            return (
              <li key={l.key} className="flex justify-between gap-3 py-2.5" style={{ borderColor: "var(--rim)" }}>
                <span>
                  {l.qty} × {found.drink.name}
                  {flavor ? <span style={{ color: "var(--ink-soft)" }}> · {flavor.name} boba</span> : null}
                </span>
                <span className="font-bold tabular-nums">{money(unitCents(found.drink, l.bobaId) * l.qty)}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 flex justify-between border-t pt-3 text-xl font-extrabold" style={{ borderColor: "var(--rim)" }}>
          <span>Total paid</span>
          <span className="tabular-nums">{money(placed.totalCents)}</span>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href={shop.mapsHref} target="_blank" rel="noopener noreferrer" className="btn btn-berry">
          Get directions
        </a>
        <Link href="/order" className="btn btn-sticker">
          Back to the menu
        </Link>
      </div>
    </div>
  );
}
