"use client";

import { useEffect, useState } from "react";
import Cup from "@/components/Cup";
import { useBag } from "./BagProvider";
import DrinkSheet from "./DrinkSheet";
import { categories, money, type Category, type Drink } from "@/lib/store";

// The menu you order from: a sticky bar to jump between sections (it follows
// along as you scroll) with the bag beside it, then every drink as a card.
// Tapping a drink opens its picker.

export default function Storefront() {
  const { count, subtotalCents, setOpen } = useBag();
  const [picked, setPicked] = useState<{ drink: Drink; category: Category } | null>(null);
  const [current, setCurrent] = useState(categories[0].id);

  // Highlight the section on screen.
  useEffect(() => {
    const sections = categories.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setCurrent(visible[0].target.id);
      },
      { rootMargin: "-150px 0px -55% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* section bar + bag, pinned under the main header */}
      <div className="sticky top-[72px] z-40" style={{ background: "rgba(249,249,243,0.94)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <nav aria-label="Menu sections" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
            {categories.map((c) => {
              const on = current === c.id;
              return (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  aria-current={on ? "true" : undefined}
                  className="whitespace-nowrap rounded-full px-3 py-2 font-[family-name:var(--font-sniglet)] text-base transition-colors sm:px-4 sm:text-[1.05rem]"
                  style={{ background: on ? "var(--ink)" : "transparent", color: on ? "var(--bone)" : "var(--ink)" }}
                >
                  {c.title}
                </a>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="btn btn-berry relative !min-h-11 !w-11 shrink-0 !gap-2 !p-0 sm:!w-auto sm:!px-4"
            aria-label={count ? `Open bag, ${count} ${count === 1 ? "drink" : "drinks"}, ${money(subtotalCents)}` : "Open bag"}
          >
            <BagIcon />
            {/* phones: a count badge on the round button; bigger screens: count and total */}
            {count ? (
              <span
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-extrabold tabular-nums sm:hidden"
                style={{ background: "var(--ink)", color: "var(--bone)" }}
              >
                {count}
              </span>
            ) : null}
            <span className="hidden tabular-nums sm:inline">{count}</span>
            {count ? <span className="hidden tabular-nums sm:inline">· {money(subtotalCents)}</span> : null}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-24">
        {categories.map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-[150px] pt-12">
            <h2 className="text-[clamp(2rem,4.6vw,3rem)] lowercase">{c.heading}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {c.items.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => setPicked({ drink: d, category: c })}
                    className="sticker group flex h-full w-full flex-col overflow-hidden text-left transition-transform hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--teal)]"
                    aria-label={`${d.name}, ${money(d.priceCents)}. Choose options`}
                  >
                    <span
                      className="flex h-[150px] items-end justify-center pt-4 sm:h-[180px]"
                      style={{ background: `color-mix(in srgb, ${d.look.top} 22%, white)` }}
                    >
                      <Cup look={d.look} className="h-full w-auto transition-transform group-hover:-rotate-3" />
                    </span>
                    <span className="flex flex-1 items-end justify-between gap-2 p-4">
                      <span>
                        <span className="block font-[family-name:var(--font-sniglet)] text-[1.15rem] leading-tight sm:text-xl">{d.name}</span>
                        <span className="mt-1 block font-bold" style={{ color: "var(--ink-soft)" }}>
                          {money(d.priceCents)}
                        </span>
                      </span>
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors group-hover:bg-[#C8173D]"
                        style={{ background: "var(--strawberry-deep)", boxShadow: "var(--shadow-button)" }}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" className="h-5 w-5" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                          <path d="M5 12h14M12 5v14" />
                        </svg>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <DrinkSheet drink={picked?.drink ?? null} category={picked?.category ?? null} onClose={() => setPicked(null)} />
    </>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
    </svg>
  );
}
