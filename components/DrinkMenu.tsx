"use client";

import { useEffect, useState } from "react";
import Cup from "@/components/Cup";
import { categories, bobaFlavors } from "@/lib/menu";

// The menu: a sticky bar to jump between sections (it follows along as you
// scroll), then every drink as a card.

export default function DrinkMenu() {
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
      {/* section bar, pinned under the main header */}
      <div className="sticky top-[72px] z-40" style={{ background: "rgba(249,249,243,0.94)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}>
        <div className="mx-auto max-w-6xl px-4 py-3">
          <nav aria-label="Menu sections" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
            {categories.map((c) => {
              const on = current === c.id;
              return (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  aria-current={on ? "true" : undefined}
                  className="flex min-h-11 items-center whitespace-nowrap rounded-full px-4 font-[family-name:var(--font-sniglet)] text-base transition-colors sm:text-[1.05rem]"
                  style={{ background: on ? "var(--ink)" : "transparent", color: on ? "var(--bone)" : "var(--ink)" }}
                >
                  {c.title}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-24">
        {categories.map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-[120px] pt-12">
            <h2 className="text-[clamp(2rem,4.6vw,3rem)] lowercase">{c.heading}</h2>
            {c.boba ? (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <h3 className="text-xl">Add boba</h3>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 font-bold">
                  {bobaFlavors.map((f) => (
                    <li key={f.id} className="flex items-center gap-2">
                      <span className="h-3.5 w-3.5 rounded-full" style={{ background: f.color }} aria-hidden="true" />
                      {f.name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {c.items.map((d) => (
                <li key={d.id} className="sticker overflow-hidden text-center">
                  <div
                    className="flex h-[150px] items-end justify-center pt-4 sm:h-[180px]"
                    style={{ background: `color-mix(in srgb, ${d.look.top} 22%, white)` }}
                  >
                    <Cup look={d.look} className="h-full w-auto" />
                  </div>
                  <h3 className="p-4 text-[1.15rem] leading-tight sm:text-xl">{d.name}</h3>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
