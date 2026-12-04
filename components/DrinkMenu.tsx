"use client";

import { useEffect, useState } from "react";
import Cup from "@/components/Cup";
import { categories, bobaFlavors, otherAddOns } from "@/lib/menu";

// The menu: a sticky bar to jump between sections (it follows along as you
// scroll), then every drink as a card, then the add-ons.

const SECTIONS = [...categories.map(({ id, title }) => ({ id, title })), { id: "add-ons", title: "Add-Ons" }];

const heading = "text-[clamp(2rem,4.6vw,3rem)] lowercase";

// The long sections get a card per drink. The short ones each get one big card
// in their own color, with the cups lined up along the counter.
const long = categories.filter((c) => c.items.length > 3);
const short = categories.filter((c) => c.items.length <= 3);
const FIELD: Record<string, string> = {
  lemonades: "color-mix(in srgb, var(--mango) 30%, white)",
  coffee: "color-mix(in srgb, var(--peel) 26%, white)",
  specialty: "color-mix(in srgb, var(--kiwi) 36%, white)",
  teas: "color-mix(in srgb, var(--aqua) 28%, white)",
};

export default function DrinkMenu() {
  const [current, setCurrent] = useState(SECTIONS[0].id);

  // Follow along: the last section whose top has reached the bar. When two sit
  // side by side, keep the one that was picked.
  useEffect(() => {
    const onScroll = () => {
      const tops = SECTIONS.map((c) => ({ id: c.id, top: document.getElementById(c.id)!.getBoundingClientRect().top }));
      const last = tops.filter((t) => t.top < 240).at(-1) ?? tops[0];
      const row = tops.filter((t) => Math.abs(t.top - last.top) < 2);
      setCurrent((now) => (row.some((t) => t.id === now) ? now : row[0].id));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* section bar, pinned under the main header: a dropdown until all the links fit */}
      <div className="sticky top-[72px] z-40" style={{ background: "rgba(249,249,243,0.94)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}>
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="relative w-fit lg:hidden">
            <select
              aria-label="Jump to a menu section"
              value={current}
              onChange={(e) => {
                setCurrent(e.target.value);
                document.getElementById(e.target.value)?.scrollIntoView();
              }}
              className="min-h-11 appearance-none rounded-full pl-5 pr-11 font-[family-name:var(--font-sniglet)] text-base"
              style={{ background: "var(--ink)", color: "var(--bone)" }}
            >
              {SECTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 20 20" className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" fill="none" stroke="var(--bone)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 7l6 6 6-6" />
            </svg>
          </div>
          <nav aria-label="Menu sections" className="hidden gap-1 lg:flex">
            {SECTIONS.map((c) => {
              const on = current === c.id;
              return (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  onClick={() => setCurrent(c.id)}
                  aria-current={on ? "true" : undefined}
                  className="flex min-h-11 items-center whitespace-nowrap rounded-full px-4 font-[family-name:var(--font-sniglet)] text-[1.05rem] transition-colors"
                  style={{ background: on ? "var(--ink)" : "transparent", color: on ? "var(--bone)" : "var(--ink)" }}
                >
                  {c.title}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-20">
        {long.map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-[100px] pt-12">
            <h2 className={heading}>{c.title}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-12">
              {c.items.map((d, i) => (
                <li key={d.id} className={`sticker overflow-hidden text-center max-lg:last:odd:col-span-2 ${c.items.length % 3 === 1 && i < 4 ? "lg:col-span-3" : "lg:col-span-4"}`}>
                  <div
                    className="flex h-[150px] items-end justify-center pt-4 sm:h-[180px]"
                    style={{ background: `color-mix(in srgb, ${d.look.top} 22%, white)` }}
                  >
                    <Cup look={d.look} className="h-full w-auto" />
                  </div>
                  <h3 className="px-2 py-4 text-[1.15rem] leading-tight sm:text-xl">{d.name}</h3>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          {short.map((c) => (
            <section key={c.id} id={c.id} className="sticker flex scroll-mt-[156px] flex-col overflow-hidden" style={{ background: FIELD[c.id] }}>
              <h2 className={`px-6 pt-6 sm:px-8 sm:pt-7 ${heading}`}>{c.title}</h2>
              <ul className="mt-5 grid flex-1 auto-cols-fr grid-flow-col text-center">
                {c.items.map((d) => (
                  <li key={d.id} className="flex flex-col items-center">
                    <Cup look={d.look} className="relative -mb-2.5 h-[150px] w-auto sm:-mb-[13px] sm:h-[190px]" />
                    <h3 className="w-full flex-1 bg-white px-2 py-5 shadow-[1px_0_0_#fff] text-[1.1rem] leading-tight sm:text-xl">{d.name}</h3>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section id="add-ons" className="scroll-mt-[100px] pt-12">
          <p className="eyebrow">make it yours</p>
          <h2 className={`mt-1 ${heading}`}>Add-Ons</h2>
          <p className="mt-3 text-lg">Add a little extra to any drink.</p>
          <div className="sticker mt-6 grid gap-8 p-6 sm:p-8 md:grid-cols-[3fr_2fr] lg:grid-cols-[3fr_1fr]">
            <div>
              <h3 className="text-2xl">Popping Boba</h3>
              <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-5 text-center lg:grid-cols-6 font-bold leading-tight">
                {bobaFlavors.map((f) => (
                  <li key={f.id} className="flex flex-col items-center gap-2">
                    <Pearl color={f.color} />
                    {f.name}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-2xl">Other Add-Ons</h3>
              <ul className="mt-5 space-y-4 font-bold">
                {otherAddOns.map((name) => (
                  <li key={name} className="flex items-center gap-4">
                    <Scoop />
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <p className="font-hand mt-14 text-center text-[clamp(1.4rem,4vw,1.9rem)] leading-snug" style={{ color: "var(--strawberry-deep)" }}>
          Made with non-GMO real fruit puree. No added sugar.
        </p>
      </div>
    </>
  );
}

/** One popping boba pearl, glossy like the ones in the drawn cups. */
function Pearl({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill={color} />
      <path d="M6 30a19 19 0 0 0 36 0 22 22 0 0 1-36 0z" fill="rgba(18,54,54,0.14)" />
      <ellipse cx="17" cy="15" rx="6" ry="4" transform="rotate(-35 17 15)" fill="#fff" opacity="0.6" />
    </svg>
  );
}

/** A heaped scoop of powder. */
function Scoop() {
  return (
    <svg viewBox="0 0 64 48" className="h-11 w-auto shrink-0" aria-hidden="true">
      <path d="M8 22C10 11 17 5 25 5s15 6 17 17z" fill="#F3EAD8" stroke="#E2CDA8" strokeWidth="2" />
      <rect x="40" y="20" width="22" height="7" rx="3.5" fill="var(--teal)" />
      <path d="M5 20h40v5c0 11-8 18-20 18S5 36 5 25z" fill="var(--teal)" />
      <path d="M11 26c1 6 4 10 9 12" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}
