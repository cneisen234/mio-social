import Link from "next/link";
import Band from "@/components/Band";
import { Actions, Button, TextLink } from "@/components/Button";
import Cup from "@/components/Cup";
import Fruit, { type FruitName } from "@/components/Fruit";
import HoursList from "@/components/HoursList";
import { Badge } from "@/components/Logo";
import OpenSign from "@/components/OpenSign";
import Photo from "@/components/Photo";
import Poster from "@/components/Poster";
import Swirl from "@/components/Swirl";
import Title, { Eyebrow } from "@/components/Title";
import { bobaFlavors, findDrink } from "@/lib/menu";
import { shop } from "@/lib/mio-social";

// Scrolling runs around the logo's swirl: cream, strawberry, mango, teal.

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
  { title: "Smoothies", section: "smoothies", list: drinks(["strawberry-banana", "peach", "mixed-berry"]) },
  { title: "Refreshers", section: "refreshers", list: drinks(["strawberry-acai", "kiwi-mint", "dragonfruit-elderberry"]) },
];
const HERO_CUP = { ...findDrink("mango")!.look, boba: bobaFlavors.find((f) => f.id === "mango")!.color };

export default function Home() {
  return (
    <div data-ends="teal">
      <section className="relative overflow-hidden px-4 pb-16 pt-6 md:pb-24 md:pt-10">
        <div className="wash pointer-events-none absolute -right-40 -top-24 h-[640px] w-[640px] rounded-full opacity-60 blur-3xl md:right-[-8%]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.05fr_1fr] md:gap-6">
          <div className="text-center md:text-left">
            <Eyebrow color="berryInk" rise>
              {shop.town}
            </Eyebrow>
            <Title as="h1" look="home">
              smoothies <span className="text-strawberry">&amp;</span>
              <br />
              refreshers
            </Title>
            <p className="rise-in rise-in-3 mx-auto mt-5 max-w-md text-lg leading-relaxed text-ink-soft md:mx-0">{shop.intro}</p>
            <div className="rise-in rise-in-4 mt-8">
              <Actions>
                <Button href="/menu">See the menu</Button>
                <Button href="/visit" look="sticker">
                  Visit us
                </Button>
              </Actions>
            </div>
            <p className="rise-in rise-in-4 mt-6 text-sm font-semibold text-ink-soft">
              {shop.address}, {shop.cityStateZip}
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[440px] md:max-w-[500px]">
            <div className="relative aspect-square">
              <Badge size={500} preload className="h-full w-full drop-shadow-(--drop-badge)" />
            </div>
            <div className="absolute -bottom-10 -left-2 w-[38%] max-w-[180px] -rotate-3 sm:-left-6">
              <OpenSign />
            </div>
            <Cup look={HERO_CUP} className="absolute -bottom-8 -right-1 w-[25%] max-w-[120px] rotate-6 drop-shadow-(--drop-cup)" />
          </div>
        </div>
      </section>

      <Swirl top="var(--badge)" bottom="var(--strawberry)" />

      <Band ground="strawberry">
        <div className="text-center text-sticker">
          <Title as="h2" look="section">
            fresh blended smoothies &amp; refreshers
          </Title>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {FEATURED.map(({ title, section, list }) => (
            <div key={title} className="sticker flex flex-col p-6 sm:p-8">
              <Title as="h3" look="pair">
                {title}
              </Title>
              <ul className="mt-5 mb-6 grid grid-cols-3 gap-3">
                {list.map((d) => (
                  <li key={d.id} className="flex flex-col items-center text-center">
                    <Cup look={d.look} className="h-auto w-full max-w-[104px]" />
                    <span className="mt-2 text-sm font-bold leading-tight sm:text-base">{d.name}</span>
                  </li>
                ))}
              </ul>
              <p>
                <TextLink look="teal" href={`/menu#${section}`}>
                  See all {title.toLowerCase()}
                </TextLink>
              </p>
            </div>
          ))}
        </div>
      </Band>

      <Swirl top="var(--strawberry)" bottom="var(--badge)" flip />

      <Band>
        <Poster sizes="(min-width: 900px) 860px, 100vw" className="mx-auto -mt-[84px] mb-11 max-w-[860px] -rotate-[1.2deg] md:-mt-[150px] md:mb-[72px]" />
        <div className="text-center">
          <Title as="h2" look="section">
            pick your fruit
          </Title>
          <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-4 sm:gap-6 md:grid-cols-6">
            {FRUITS.map((f) => (
              <li key={f.name}>
                <Link href="/menu" className="group flex flex-col items-center gap-3 rounded-(--radius) p-2 transition-transform hover:-translate-y-1">
                  <span className="fruit-sticker flex aspect-square w-full max-w-[120px] items-center justify-center p-[18%] transition-shadow group-hover:shadow-(--shadow-lifted)">
                    <Fruit name={f.name} />
                  </span>
                  <span className="font-heading text-lg">{f.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Swirl top="var(--badge)" bottom="var(--mango)" />

      <Band ground="mango" split>
        <figure className="relative md:-rotate-1">
          <Photo name="crew" alt="The Mio Social crew with family and friends in front of their Fourth of July parade float" />
          <figcaption className="mt-3 text-center font-hand text-lg">our crew and family after the Fourth of July parade in Mio</figcaption>
        </figure>
        <div className="text-center md:text-left">
          <Eyebrow color="ink">the social part</Eyebrow>
          <Title as="h2" look="saying">
            {shop.together}
          </Title>
          <p className="mx-auto mt-5 mb-8 max-w-md text-lg md:mx-0">{shop.thanks}</p>
          <Actions>
            <Button href="/about" look="sticker">
              About us
            </Button>
          </Actions>
        </div>
      </Band>

      <Swirl top="var(--mango)" bottom="var(--teal-deep)" flip />

      <Band ground="teal" split>
        <div className="text-center md:text-left">
          <Eyebrow color="mango">come see us</Eyebrow>
          <Title as="h2" look="section">
            {shop.address}
          </Title>
          <p className="mt-2 text-lg">{shop.cityStateZip}</p>
          <div className="mx-auto mt-6 mb-8 max-w-sm md:mx-0">
            <p className="mb-2 font-heading text-xl">Hours</p>
            <HoursList look="band" />
          </div>
          <Actions>
            <Button href={shop.mapsHref} look="cream">
              Get directions
            </Button>
          </Actions>
        </div>
        <figure>
          <Photo name="trailer" alt="The hot pink Mio Social trailer serving at an outdoor event, with its menu board out front" />
          <figcaption className="mt-3 text-center">{shop.trailer}</figcaption>
        </figure>
      </Band>
    </div>
  );
}
