import type { Metadata } from "next";
import Swirl from "@/components/Swirl";
import { OpenChip } from "@/components/OpenSign";
import Storefront from "@/components/store/Storefront";
import { shop } from "@/lib/mio-social";

export const metadata: Metadata = {
  title: "Order Ahead — Mio Social Smoothies & Refreshers | Mio, Michigan",
  description: "Order Mio Social smoothies, refreshers and specialty drinks ahead, then pick them up at 339 E Miller Rd in Mio.",
};

// DEMO STORE: it works like a real one (menu, boba, bag, checkout), but nothing
// is charged or sent. Prices are made up (data/menu.json).

export default function OrderPage() {
  return (
    <>
      <section className="px-4 pb-10 pt-10 text-center md:pb-14 md:pt-14" style={{ background: "var(--strawberry)", color: "#fff" }}>
        <div className="mx-auto max-w-3xl">
          <h1 className="rise-in text-[clamp(3rem,8vw,5.4rem)] lowercase">order ahead</h1>
          <p className="rise-in rise-in-2 mx-auto mt-4 max-w-xl text-lg">
            Pick your drinks and pick them up at {shop.address} in Mio.
          </p>
          <OpenChip className="rise-in rise-in-3 mt-5 rounded-full bg-white/15 px-4 py-2" />
        </div>
      </section>
      <Swirl top="var(--strawberry)" bottom="var(--badge)" />
      <Storefront />
    </>
  );
}
