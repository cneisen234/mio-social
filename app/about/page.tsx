import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Swirl from "@/components/Swirl";
import Cup from "@/components/Cup";
import { shop, parade } from "@/lib/mio-social";
import { findDrink } from "@/lib/store";

export const metadata: Metadata = {
  title: "Our Story — Mio Social | Mio, Michigan",
  description: "Mio Social is a smoothie cafe in Mio, Michigan, looking to bring our communities together.",
};

// Our Story: the "social" in Mio Social. Two cups clinking up top, then the
// things they've done together with Mio: the Fourth of July float, the pink
// trailer at local events, and their new home on Miller Road. Only facts from
// their own posts and Up North Voice (lib/mio-social.ts).

const STRAWBERRY = findDrink("strawberry")!.drink.look;
const MANGO = findDrink("mango")!.drink.look;

export default function AboutPage() {
  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="overflow-hidden px-4 pb-14 pt-10 md:pb-20 md:pt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.2fr_1fr]">
          <div className="text-center md:text-left">
            <p className="eyebrow rise-in">our story</p>
            <h1 className="rise-in rise-in-2 mt-3 text-[clamp(3rem,7.6vw,5.6rem)] lowercase">a smoothie cafe in mio</h1>
            <p className="rise-in rise-in-3 mx-auto mt-5 max-w-md text-xl leading-relaxed md:mx-0" style={{ color: "var(--ink-soft)" }}>
              Looking to bring our communities together.
            </p>
          </div>

          {/* two cups, clinking */}
          <div className="rise-in rise-in-3 relative mx-auto flex h-[260px] w-[280px] items-end justify-center sm:h-[320px] sm:w-[340px]" aria-hidden="true">
            <Cup look={STRAWBERRY} className="absolute bottom-0 left-[6%] h-[88%] w-auto -rotate-[14deg] drop-shadow-[0_12px_16px_rgba(18,54,54,0.18)]" />
            <Cup look={MANGO} className="absolute bottom-0 right-[6%] h-[88%] w-auto rotate-[14deg] drop-shadow-[0_12px_16px_rgba(18,54,54,0.18)]" />
            {/* the clink */}
            <svg viewBox="0 0 80 60" className="absolute left-1/2 top-[2%] w-[70px] -translate-x-1/2">
              <path d="M40 30 V6" stroke="var(--strawberry)" strokeWidth="5" strokeLinecap="round" />
              <path d="M30 34 L14 20" stroke="var(--peel)" strokeWidth="5" strokeLinecap="round" />
              <path d="M50 34 L66 20" stroke="var(--teal)" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </section>

      <Swirl top="var(--badge)" bottom="var(--teal-deep)" />

      {/* ---------------- THE FLOAT ---------------- */}
      <section className="band" style={{ background: "var(--teal-deep)", color: "var(--bone)" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14">
          <figure className="md:order-2 md:rotate-1">
            <div className="relative aspect-[1100/709] overflow-hidden rounded-[var(--radius)] border-[8px] border-white shadow-[0_14px_30px_rgba(0,0,0,0.25)]">
              <Image
                src="/photos/mio-social-crew.webp"
                alt="The Mio Social crew with family and friends in front of their Fourth of July float and its Liberty Bell"
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
          <div>
            <p className="eyebrow" style={{ color: "var(--mango)" }}>
              fourth of july in mio
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,5vw,3.4rem)] lowercase">we built a float</h2>
            <p className="mt-4 max-w-lg text-lg">{parade.intro}</p>
            <ul className="mt-6 max-w-lg">
              {parade.facts.map(([label, value]) => (
                <li key={label} className="flex gap-4 border-t py-3" style={{ borderColor: "rgba(249,249,243,0.2)" }}>
                  <span className="w-24 shrink-0 font-[family-name:var(--font-sniglet)] text-lg" style={{ color: "var(--mango)" }}>
                    {label}
                  </span>
                  <span>{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Swirl top="var(--teal-deep)" bottom="var(--mango)" flip />

      {/* ---------------- THE PINK TRAILER ---------------- */}
      <section className="band" style={{ background: "var(--mango)" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14">
          <figure className="md:-rotate-1">
            <div className="relative aspect-[1600/1377] overflow-hidden rounded-[var(--radius)] border-[8px] border-white shadow-[0_14px_30px_rgba(18,54,54,0.22)]">
              <Image
                src="/photos/trailer-sky.webp"
                alt="The hot pink Mio Social trailer parked under a blue sky, with a smoothies flag beside it"
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
          <div>
            <p className="eyebrow" style={{ color: "var(--ink)" }}>
              on the road
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,5vw,3.4rem)] lowercase">the pink trailer</h2>
            <p className="mt-4 max-w-lg text-lg">{shop.trailer}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Places the trailer has been">
              {shop.trailerStops.map((s) => (
                <li key={s} className="rounded-full bg-white px-4 py-2 font-bold">
                  {s}
                </li>
              ))}
            </ul>
            <a href={shop.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-sticker mt-8">
              Follow along on Facebook
            </a>
          </div>
        </div>
      </section>

      <Swirl top="var(--mango)" bottom="var(--badge)" />

      {/* ---------------- NEW HOME ---------------- */}
      <section className="band text-center">
        <div className="mx-auto max-w-2xl">
          <p className="eyebrow">our new home</p>
          <h2 className="mt-2 text-[clamp(2.2rem,5vw,3.4rem)] lowercase">339 e miller rd</h2>
          <p className="mt-3 text-lg" style={{ color: "var(--ink-soft)" }}>
            We’ve moved to {shop.address} in Mio.
          </p>
          <p className="font-hand mt-8 text-[clamp(1.6rem,4vw,2.2rem)] leading-snug" style={{ color: "var(--strawberry-deep)" }}>
            {shop.thanks}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/visit" className="btn btn-berry">
              Visit us
            </Link>
            <Link href="/order" className="btn btn-sticker">
              Order ahead
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
