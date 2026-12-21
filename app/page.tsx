import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/Logo";
import Swirl from "@/components/Swirl";
import Poster from "@/components/Poster";
import Cup from "@/components/Cup";
import Fruit, { type FruitName } from "@/components/Fruit";
import OpenSign from "@/components/OpenSign";
import { shop } from "@/lib/mio-social";
import { hoursRows } from "@/lib/time";
import { findDrink, bobaFlavors } from "@/lib/menu";

// Home: built around their swirl. Scrolling runs around its colors
// (cream badge → strawberry → mango → teal), the swirl's ribbon carrying each
// one into the next, and the page lands on their own line: smoothies and
// refreshers bring great people together.

const FRUITS: { name: FruitName; label: string }[] = [
  { name: "strawberry", label: "Strawberry" },
  { name: "mango", label: "Mango" },
  { name: "banana", label: "Banana" },
  { name: "pineapple", label: "Pineapple" },
  { name: "kiwi", label: "Kiwi" },
  { name: "blueberry", label: "Berry" },
];

const drinks = (ids: string[]) => ids.map((id) => findDrink(id)!);
const FEATURED = [
  ["Smoothies", "smoothies", drinks(["strawberry-banana", "peach", "mixed-berry"])],
  ["Refreshers", "refreshers", drinks(["strawberry-acai", "kiwi-mint", "dragonfruit-elderberry"])],
] as const;
// The hero's cup: a mango smoothie with mango boba
const HERO_CUP = { ...findDrink("mango")!.look, boba: bobaFlavors.find((f) => f.id === "mango")!.color };

export default function Home() {
  return (
    <div data-ends="teal">
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden px-4 pb-16 pt-6 md:pb-24 md:pt-10">
        {/* a pale wash of the swirl's colors behind the badge */}
        <div
          className="pointer-events-none absolute -right-40 -top-24 h-[640px] w-[640px] rounded-full opacity-60 blur-3xl md:right-[-8%]"
          style={{ background: "radial-gradient(circle at 40% 40%, var(--strawberry-soft), var(--mango-soft) 45%, var(--aqua-soft) 70%, transparent 72%)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.05fr_1fr] md:gap-6">
          <div className="text-center md:text-left">
            <p className="eyebrow rise-in" style={{ color: "var(--strawberry-ink)" }}>{shop.town}</p>
            <h1 className="rise-in rise-in-2 mt-3 text-[clamp(3.1rem,8.6vw,6.2rem)] lowercase">
              smoothies <span style={{ color: "var(--strawberry)" }}>&amp;</span>
              <br />
              refreshers
            </h1>
            <p className="rise-in rise-in-3 mx-auto mt-5 max-w-md text-lg leading-relaxed md:mx-0" style={{ color: "var(--ink-soft)" }}>
              {shop.intro}
            </p>
            <div className="rise-in rise-in-4 mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link href="/menu" className="btn btn-berry">
                See the menu
              </Link>
              <Link href="/visit" className="btn btn-sticker">
                Visit us
              </Link>
            </div>
            <p className="rise-in rise-in-4 mt-6 text-sm font-semibold" style={{ color: "var(--ink-soft)" }}>
              {shop.address}, {shop.cityStateZip}
            </p>
          </div>

          {/* the badge, with a cup and their easel sign standing in front of it */}
          <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[440px] md:max-w-[500px]">
            <div className="relative aspect-square">
              <Badge size={500} preload className="h-full w-full drop-shadow-[0_18px_30px_rgba(18,54,54,0.18)]" />
            </div>
            <OpenSign className="absolute -bottom-10 -left-2 w-[38%] max-w-[180px] -rotate-3 sm:-left-6" />
            <Cup look={HERO_CUP} className="absolute -bottom-8 -right-1 w-[25%] max-w-[120px] rotate-6 drop-shadow-[0_10px_14px_rgba(18,54,54,0.2)]" />
          </div>
        </div>
      </section>

      <Swirl top="var(--badge)" bottom="var(--strawberry)" />

      {/* ---------------- THE MENU, IN TWO ---------------- */}
      <section className="band band-dark" style={{ background: "var(--strawberry)" }}>
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-[clamp(2.2rem,5vw,3.4rem)] lowercase text-white">fresh blended smoothies &amp; refreshers</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {FEATURED.map(([title, anchor, list]) => (
              <div key={title} className="sticker flex flex-col p-6 sm:p-8">
                <h3 className="text-[1.9rem]">{title}</h3>
                <ul className="mt-5 grid grid-cols-3 gap-3">
                  {list.map((d) => (
                    <li key={d.id} className="flex flex-col items-center text-center">
                      <Cup look={d.look} className="h-auto w-full max-w-[104px]" />
                      <span className="mt-2 text-sm font-bold leading-tight sm:text-base">{d.name}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/menu#${anchor}`} className="link mt-6 self-start">
                  See all {title.toLowerCase()}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Swirl top="var(--strawberry)" bottom="var(--badge)" flip />

      {/* ---------------- PICK A FRUIT, under their astronauts ---------------- */}
      <section className="band">
        <Poster
          sizes="(min-width: 900px) 860px, 100vw"
          className="mx-auto -mt-[84px] mb-11 max-w-[860px] -rotate-[1.2deg] md:-mt-[150px] md:mb-[72px]"
        />
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="text-[clamp(2.2rem,5vw,3.4rem)] lowercase">pick your fruit</h2>
          <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-4 sm:gap-6 md:grid-cols-6">
            {FRUITS.map((f) => (
              <li key={f.name}>
                <Link
                  href="/menu"
                  className="group flex flex-col items-center gap-3 rounded-[var(--radius)] p-2 transition-transform hover:-translate-y-1"
                >
                  <span className="sticker flex aspect-square w-full max-w-[120px] items-center justify-center rounded-full p-[18%] transition-shadow group-hover:shadow-[0_10px_20px_rgba(18,54,54,0.16)]">
                    <Fruit name={f.name} className="h-full w-full" />
                  </span>
                  <span className="font-[family-name:var(--font-sniglet)] text-lg">{f.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Swirl top="var(--badge)" bottom="var(--mango)" />

      {/* ---------------- BRING PEOPLE TOGETHER ---------------- */}
      <section className="band band-mango" style={{ background: "var(--mango)" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14">
          <figure className="relative md:-rotate-1">
            <div className="relative aspect-[1100/709] overflow-hidden rounded-[var(--radius)] border-[8px] border-white shadow-[0_14px_30px_rgba(18,54,54,0.22)]">
              <Image
                src="/photos/mio-social-crew.webp"
                alt="The Mio Social crew with family and friends in front of their Fourth of July parade float"
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="font-hand mt-3 text-center text-lg">our crew and family after the Fourth of July parade in Mio</figcaption>
          </figure>
          <div className="text-center md:text-left">
            <p className="eyebrow" style={{ color: "var(--ink)" }}>
              the social part
            </p>
            <h2 className="mt-2 text-[clamp(2rem,4.4vw,3.1rem)]">{shop.together}</h2>
            <p className="mx-auto mt-5 max-w-md text-lg md:mx-0">{shop.thanks}</p>
            <Link href="/about" className="btn btn-sticker mt-8">
              About us
            </Link>
          </div>
        </div>
      </section>

      <Swirl top="var(--mango)" bottom="var(--teal-deep)" flip />

      {/* ---------------- VISIT ---------------- */}
      <section className="band band-dark" style={{ background: "var(--teal-deep)", color: "var(--bone)" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14">
          <div className="text-center md:text-left">
            <p className="eyebrow" style={{ color: "var(--mango-light)" }}>
              come see us
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,5vw,3.4rem)] lowercase">339 e miller rd</h2>
            <p className="mt-2 text-lg">{shop.cityStateZip}</p>
            <div className="mx-auto mt-6 max-w-sm md:mx-0">
              <p className="mb-2 flex items-center justify-center gap-2 font-[family-name:var(--font-sniglet)] text-xl md:justify-start">Hours</p>
              <dl className="space-y-1.5">
                {hoursRows().map((r) => (
                  <div key={r.days} className="flex justify-between gap-4 border-b pb-1.5" style={{ borderColor: "rgba(249,249,243,0.18)" }}>
                    <dt>{r.days}</dt>
                    <dd className="font-bold">{r.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <a href={shop.mapsHref} target="_blank" rel="noopener noreferrer" className="btn btn-cream">
                Get directions
              </a>
            </div>
          </div>
          <figure>
            <div className="relative aspect-[1170/696] overflow-hidden rounded-[var(--radius)] border-[8px] border-white shadow-[0_14px_30px_rgba(0,0,0,0.25)]">
              <Image
                src="/photos/pink-trailer.webp"
                alt="The hot pink Mio Social trailer serving at an outdoor event, with its menu board out front"
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-center">{shop.trailer}</figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}
