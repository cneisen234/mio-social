import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Swirl from "@/components/Swirl";
import OpenSign, { HoursTable } from "@/components/OpenSign";
import { shop } from "@/lib/mio-social";

export const metadata: Metadata = {
  title: "Visit",
  description: "Find Mio Social at 339 E Miller Rd in Mio, Michigan: hours, directions and where to find the pink trailer.",
};

// Visit: their easel sign out front, then the hours and a map, then the pink
// trailer and how to reach them. No phone until the owners give the real one
// (Chris, 2026-11-19).

export default function VisitPage() {
  return (
    <>
      {/* ---------------- HERO: the sign out front ---------------- */}
      <section className="overflow-hidden px-4 pb-14 pt-10 md:pb-16 md:pt-14">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.3fr_1fr]">
          <div className="text-center md:text-left">
            <p className="eyebrow rise-in">visit</p>
            <h1 className="rise-in rise-in-2 mt-3 text-[clamp(3rem,8vw,5.8rem)] lowercase">come see us</h1>
            <address className="rise-in rise-in-3 mt-4 text-xl not-italic leading-relaxed">
              {shop.address}
              <br />
              {shop.cityStateZip}
            </address>
            <div className="rise-in rise-in-4 mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <a href={shop.mapsHref} target="_blank" rel="noopener noreferrer" className="btn btn-berry">
                Get directions
              </a>
              <Link href="/menu" className="btn btn-sticker">
                See the menu
              </Link>
            </div>
          </div>
          <OpenSign className="rise-in rise-in-3 mx-auto w-[210px] -rotate-2 sm:w-[250px] md:w-[280px]" />
        </div>
      </section>

      <Swirl top="var(--badge)" bottom="var(--strawberry)" />

      {/* ---------------- HOURS + MAP ---------------- */}
      <section className="band band-dark" style={{ background: "var(--strawberry)" }}>
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[1fr_1.25fr]">
          <div className="sticker p-5 sm:p-7">
            <h2 className="text-[2rem] lowercase">hours</h2>
            <HoursTable className="mt-4 -mx-2" />
          </div>
          <div className="sticker flex flex-col p-5 sm:p-7">
            <h2 className="text-[2rem] lowercase">find us</h2>
            <p className="mt-1" style={{ color: "var(--ink-soft)" }}>
              {shop.address}, {shop.cityStateZip}
            </p>
            <div className="relative mt-4 min-h-[260px] flex-1 overflow-hidden rounded-[20px]" style={{ background: "var(--aqua-soft)" }}>
              <iframe
                src={shop.mapsEmbed}
                title="Map showing Mio Social at 339 E Miller Rd, Mio, Michigan"
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      <Swirl top="var(--strawberry)" bottom="var(--badge)" flip />

      {/* ---------------- THE TRAILER + SAY HI ---------------- */}
      <section className="band">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14">
          <figure className="md:-rotate-1">
            <div className="relative aspect-[1170/696] overflow-hidden rounded-[var(--radius)] border-[8px] border-white shadow-[0_14px_30px_rgba(18,54,54,0.18)]">
              <Image
                src="/photos/pink-trailer.webp"
                alt="The hot pink Mio Social trailer serving at an outdoor event, with its menu board out front"
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
          <div className="text-center md:text-left">
            <p className="eyebrow">at local events</p>
            <h2 className="mt-2 text-[clamp(2.2rem,5vw,3.4rem)] lowercase">catch the trailer</h2>
            <p className="mx-auto mt-4 max-w-md text-lg md:mx-0">{shop.trailer}</p>
            <p className="mx-auto mt-6 max-w-md text-lg font-bold md:mx-0">Questions? Email us or message us on Facebook.</p>
            <p className="mt-2 text-lg">
              <a href={shop.email.href} className="link">
                {shop.email.display}
              </a>
            </p>
            <a href={shop.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-sticker mt-4">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" />
              </svg>
              Message us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
