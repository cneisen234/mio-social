"use client";

import { useEffect, useState } from "react";
import { BobaButton } from "@/components/BobaPile";
import Cup from "@/components/Cup";
import Flag from "@/components/Flag";
import Title, { Eyebrow } from "@/components/Title";
import { bobaFlavors, categories, otherAddOns } from "@/lib/menu";

const SECTIONS = [...categories.map(({ id, title }) => ({ id, title })), { id: "add-ons", title: "Add-Ons" }];

/** A section with more drinks than this gets a card per drink; the others are one card each, in their own color. */
const FIT_IN_ONE = 3;
const long = categories.filter((c) => c.items.length > FIT_IN_ONE);
const short = categories.filter((c) => c.items.length <= FIT_IN_ONE);
const FIELD: Record<string, string> = {
  lemonades: "bg-mango-field",
  coffee: "bg-peel-field",
  specialty: "bg-kiwi-field",
  teas: "bg-aqua-field",
};

/** A section is the current one once its top is this near the top of the screen: just under the bar. */
const UNDER_THE_BAR_PX = 240;

export default function DrinkMenu() {
  const [current, setCurrent] = useState(SECTIONS[0].id);

  // When two sections stand side by side, the one that was picked stays the current one.
  useEffect(() => {
    const onScroll = () => {
      const tops = SECTIONS.map((c) => ({ id: c.id, top: document.getElementById(c.id)!.getBoundingClientRect().top }));
      const last = tops.filter((t) => t.top < UNDER_THE_BAR_PX).at(-1) ?? tops[0];
      const row = tops.filter((t) => Math.abs(t.top - last.top) < 2);
      setCurrent((now) => (row.some((t) => t.id === now) ? now : row[0].id));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="sticky top-[72px] z-40 bg-badge/94 backdrop-blur-[10px]">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="relative w-fit lg:hidden">
            <select
              aria-label="Jump to a menu section"
              value={current}
              onChange={(e) => {
                setCurrent(e.target.value);
                document.getElementById(e.target.value)?.scrollIntoView();
              }}
              className="min-h-11 appearance-none rounded-full bg-ink pl-5 pr-11 font-heading text-base text-bone"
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
            {SECTIONS.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                onClick={() => setCurrent(c.id)}
                aria-current={current === c.id ? "true" : undefined}
                className="flex min-h-11 items-center whitespace-nowrap rounded-full px-4 font-heading text-[1.05rem] text-ink transition-colors aria-[current=true]:bg-ink aria-[current=true]:text-bone"
              >
                {c.title}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4">
        {long.map((c, n) => (
          <section key={c.id} id={c.id} className={`grid scroll-mt-[100px] gap-x-4 pt-12 lg:gap-x-12 ${n % 2 ? "grid-cols-[1fr_76px] lg:grid-cols-[1fr_180px]" : "grid-cols-[76px_1fr] lg:grid-cols-[180px_1fr]"}`}>
            {/* goes along beside the drinks on a phone */}
            <div className={`sticky top-[150px] self-start lg:static ${n % 2 ? "order-last" : ""}`}>
              <Flag of={c.id} />
            </div>
            <div>
              <Title as="h2" look="drinks">
                {c.title}
              </Title>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12">
                {c.items.map((d, i) => (
                  <li key={d.id} className={`sticker overflow-hidden text-center max-lg:last:odd:col-span-2 ${c.items.length % 3 === 1 && i < 4 ? "lg:col-span-3" : "lg:col-span-4"}`}>
                    <div className="flex h-[168px] items-end justify-center pt-3 sm:h-[210px]" style={{ background: `color-mix(in srgb, ${d.tint} 26%, var(--sticker))` }}>
                      <Cup drink={d.id} sizes="120px" className="h-full w-auto" />
                    </div>
                    <h3 className="px-1.5 py-4 text-[1.1rem] leading-tight sm:text-xl">{d.name}</h3>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          {short.map((c) => (
            <section key={c.id} id={c.id} className={`sticker grid scroll-mt-[156px] grid-cols-[68px_1fr] overflow-hidden sm:grid-cols-[104px_1fr] ${FIELD[c.id]}`}>
              <div className="self-end pl-3 pt-5 sm:pl-5">
                <Flag of={c.id} />
              </div>
              <div className="flex flex-col">
                <div className="px-4 pt-6 sm:px-6 sm:pt-7">
                  <Title as="h2" look="drinks">
                    {c.title}
                  </Title>
                </div>
                <ul className="mt-5 grid flex-1 auto-cols-fr grid-flow-col text-center">
                  {c.items.map((d) => (
                    <li key={d.id} className="flex flex-col items-center justify-end">
                      <Cup drink={d.id} sizes="120px" className="relative -mb-1.5 h-[138px] w-auto sm:h-[200px]" />
                      <h3 className="flex min-h-[4.6rem] w-full items-center justify-center bg-sticker px-1 py-3 shadow-(--shadow-seam) text-[1.05rem] leading-tight sm:text-xl">{d.name}</h3>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>

        <section id="add-ons" className="scroll-mt-[100px] pt-12">
          <Eyebrow>make it yours</Eyebrow>
          <Title as="h2" look="drinks">
            Add-Ons
          </Title>
          <p className="mt-3 text-lg">Add a little extra to any drink.</p>
          <div className="sticker mt-6 grid gap-8 p-6 sm:p-8 md:grid-cols-[3fr_2fr] lg:grid-cols-[3fr_1fr]">
            <div>
              <Title as="h3" look="part">
                Popping Boba
              </Title>
              <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-5 text-center lg:grid-cols-6">
                {bobaFlavors.map((f) => (
                  <li key={f.id}>
                    <BobaButton id={f.id} name={f.name} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Title as="h3" look="part">
                Other Add-Ons
              </Title>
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

        <p className="mt-14 text-center font-hand text-[clamp(1.4rem,4vw,1.9rem)] leading-snug text-strawberry-deep">Made with non-GMO real fruit puree. No added sugar.</p>
      </div>
    </>
  );
}

function Scoop() {
  return (
    <svg viewBox="0 0 64 48" className="h-11 w-auto shrink-0" aria-hidden="true">
      <path d="M8 22C10 11 17 5 25 5s15 6 17 17z" fill="var(--powder)" stroke="var(--powder-edge)" strokeWidth="2" />
      <rect x="40" y="20" width="22" height="7" rx="3.5" fill="var(--teal)" />
      <path d="M5 20h40v5c0 11-8 18-20 18S5 36 5 25z" fill="var(--teal)" />
      <path d="M11 26c1 6 4 10 9 12" fill="none" stroke="var(--sticker)" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}
