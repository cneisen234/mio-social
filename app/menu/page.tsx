import type { Metadata } from "next";
import Swirl from "@/components/Swirl";
import Poster from "@/components/Poster";
import { OpenChip } from "@/components/OpenSign";
import DrinkMenu from "@/components/DrinkMenu";
import { shop } from "@/lib/mio-social";

export const metadata: Metadata = {
  title: "Menu",
  description: "Smoothies, refreshers, lemonades, coffee, specialty drinks and teas at Mio Social, 339 E Miller Rd in Mio, Michigan.",
};

export default function MenuPage() {
  return (
    <>
      <section className="relative z-10 flow-root px-4 pt-10 text-center md:pt-14" style={{ background: "var(--strawberry-deep)", color: "#fff" }}>
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow rise-in" style={{ color: "#fff" }}>
            fresh · delicious · made to order
          </p>
          <h1 className="rise-in mt-2 text-[clamp(3rem,8vw,5.4rem)] lowercase">our menu</h1>
          <p className="rise-in rise-in-2 mx-auto mt-4 max-w-xl text-lg">
            Stop by {shop.address} in Mio to order.
          </p>
          <OpenChip className="rise-in rise-in-3 mt-5 rounded-full bg-white/10 px-4 py-2" />
        </div>
        {/* their astronauts, hanging over the swirl (by the swirl’s own height) */}
        <Poster preload sizes="(min-width: 800px) 760px, 100vw" className="mx-auto -mb-[max(88px,9.17vw)] mt-7 max-w-[760px] -rotate-1 md:mt-9" />
      </section>
      <div className="pb-16">
        <Swirl top="var(--strawberry-deep)" bottom="var(--badge)" />
      </div>
      <DrinkMenu />
    </>
  );
}
