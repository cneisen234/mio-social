import type { Metadata } from "next";
import BobaPile from "@/components/BobaPile";
import DrinkMenu from "@/components/DrinkMenu";
import { OpenChip } from "@/components/OpenSign";
import Poster from "@/components/Poster";
import Swirl from "@/components/Swirl";
import Title, { Eyebrow } from "@/components/Title";
import { shop } from "@/lib/mio-social";

export const metadata: Metadata = {
  title: "Menu",
  description: `Smoothies, refreshers, lemonades, coffee, specialty drinks and teas at Mio Social, ${shop.address} in ${shop.town}.`,
};

export default function MenuPage() {
  return (
    <>
      <section className="relative z-10 flow-root bg-strawberry-deep px-4 pt-10 text-center text-sticker md:pt-14">
        <div className="mx-auto max-w-3xl">
          <Eyebrow color="white" rise>
            fresh · delicious · made to order
          </Eyebrow>
          <Title as="h1" look="menu">
            our menu
          </Title>
          <p className="rise-in rise-in-2 mx-auto mt-4 max-w-xl text-lg">Stop by {shop.address} in Mio to order.</p>
          <div className="rise-in rise-in-3 mt-5">
            <OpenChip />
          </div>
        </div>
        {/* hangs over the swirl by the swirl's own height */}
        <Poster preload sizes="(min-width: 800px) 760px, 100vw" className="mx-auto -mb-[max(88px,9.17vw)] mt-7 max-w-[760px] -rotate-1 md:mt-9" />
      </section>
      <div className="pb-16">
        <Swirl top="var(--strawberry-deep)" bottom="var(--badge)" />
      </div>
      <DrinkMenu />
      <BobaPile />
    </>
  );
}
