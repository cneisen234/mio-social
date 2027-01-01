import type { Metadata } from "next";
import Band from "@/components/Band";
import { Actions, Button } from "@/components/Button";
import Photo from "@/components/Photo";
import Poster from "@/components/Poster";
import Pour from "@/components/Pour";
import Swirl from "@/components/Swirl";
import Title, { Eyebrow } from "@/components/Title";
import { parade, shop } from "@/lib/mio-social";

export const metadata: Metadata = {
  title: "About Us",
  description: "Mio Social is a smoothie cafe in Mio, Michigan, looking to bring our communities together.",
};

export default function AboutPage() {
  return (
    <>
      <section className="overflow-hidden px-4 pb-14 pt-10 md:pb-20 md:pt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1fr_1.1fr]">
          <div className="text-center md:text-left">
            <Eyebrow rise>about us</Eyebrow>
            <Title as="h1" look="about">
              a smoothie cafe in mio
            </Title>
            <p className="rise-in rise-in-3 mx-auto mt-5 max-w-md text-xl leading-relaxed text-ink-soft md:mx-0">Looking to bring our communities together.</p>
          </div>
          <Poster preload sizes="(min-width: 768px) 600px, 100vw" className="rise-in rise-in-3 mx-auto w-full max-w-[600px] rotate-[1.5deg]" />
        </div>
      </section>

      <Swirl top="var(--badge)" bottom="var(--teal-deep)" />

      <Band ground="teal">
        <div className="text-center">
          <Eyebrow color="mango">fourth of july in mio</Eyebrow>
          <Title as="h2" look="section">
            we built a float
          </Title>
          <p className="mx-auto mt-4 max-w-lg text-lg">{parade.intro}</p>
          <Pour>
            <Photo name="crew" alt="The Mio Social crew with family and friends in front of their Fourth of July float and its Liberty Bell" />
          </Pour>
        </div>
        <ul className="mx-auto max-w-2xl">
          {parade.facts.map(([label, value]) => (
            <li key={label} className="flex gap-4 border-t border-bone/20 py-3">
              <span className="w-24 shrink-0 font-heading text-lg text-mango-light">{label}</span>
              <span>{value}</span>
            </li>
          ))}
        </ul>
      </Band>

      <Swirl top="var(--teal-deep)" bottom="var(--mango)" flip />

      <Band ground="mango" split>
        <figure className="md:-rotate-1">
          <Photo name="trailerSky" alt="The hot pink Mio Social trailer parked under a blue sky, with a smoothies flag beside it" />
        </figure>
        <div>
          <Eyebrow color="ink">on the road</Eyebrow>
          <Title as="h2" look="section">
            the pink trailer
          </Title>
          <p className="mt-4 max-w-lg text-lg">{shop.trailer}</p>
          <ul className="mt-5 mb-8 flex flex-wrap gap-2" aria-label="Places the trailer has been">
            {shop.trailerStops.map((s) => (
              <li key={s} className="rounded-full bg-sticker px-4 py-2 font-bold">
                {s}
              </li>
            ))}
          </ul>
          <Actions place="left">
            <Button href={shop.facebook} look="sticker">
              Follow along on Facebook
            </Button>
          </Actions>
        </div>
      </Band>

      <Swirl top="var(--mango)" bottom="var(--badge)" />

      <Band>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>our new home</Eyebrow>
          <Title as="h2" look="section">
            {shop.address}
          </Title>
          <p className="mt-3 text-lg text-ink-soft">
            We’ve moved to {shop.address} in Mio.
          </p>
          <p className="mt-8 mb-8 font-hand text-[clamp(1.6rem,4vw,2.2rem)] leading-snug text-strawberry-deep">{shop.thanks}</p>
          <Actions place="middle">
            <Button href="/visit">Visit us</Button>
            <Button href="/menu" look="sticker">
              See the menu
            </Button>
          </Actions>
        </div>
      </Band>
    </>
  );
}
