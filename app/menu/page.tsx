import type { Metadata } from "next";
import Swirl from "@/components/Swirl";
import { OpenChip } from "@/components/OpenSign";
import DrinkMenu from "@/components/DrinkMenu";
import { shop } from "@/lib/mio-social";

export const metadata: Metadata = {
  title: "Menu",
  description: "Smoothies, refreshers and specialty drinks at Mio Social, 339 E Miller Rd in Mio, Michigan.",
};

export default function MenuPage() {
  return (
    <>
      <section className="px-4 pb-10 pt-10 text-center md:pb-14 md:pt-14" style={{ background: "var(--strawberry)", color: "#fff" }}>
        <div className="mx-auto max-w-3xl">
          <h1 className="rise-in text-[clamp(3rem,8vw,5.4rem)] lowercase">our menu</h1>
          <p className="rise-in rise-in-2 mx-auto mt-4 max-w-xl text-lg">
            Stop by {shop.address} in Mio to order.
          </p>
          <OpenChip className="rise-in rise-in-3 mt-5 rounded-full bg-white/15 px-4 py-2" />
        </div>
      </section>
      <Swirl top="var(--strawberry)" bottom="var(--badge)" />
      <DrinkMenu />
    </>
  );
}
