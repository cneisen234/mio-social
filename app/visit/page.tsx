import type { Metadata } from "next";
import Band from "@/components/Band";
import { Actions, Button, TextLink } from "@/components/Button";
import { FacebookIcon } from "@/components/Icon";
import OpenSign, { HoursTable } from "@/components/OpenSign";
import Photo from "@/components/Photo";
import Swirl from "@/components/Swirl";
import Title, { Eyebrow } from "@/components/Title";
import { shop } from "@/lib/mio-social";

export const metadata: Metadata = {
  title: "Visit",
  description: `Find Mio Social at ${shop.address} in ${shop.town}: hours, directions and where to find the pink trailer.`,
};

export default function VisitPage() {
  return (
    <>
      <section className="overflow-hidden px-4 pb-14 pt-10 md:pb-16 md:pt-14">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.3fr_1fr]">
          <div className="text-center md:text-left">
            <Eyebrow rise>visit</Eyebrow>
            <Title as="h1" look="visit">
              come see us
            </Title>
            <address className="rise-in rise-in-3 mt-4 text-xl not-italic leading-relaxed">
              {shop.address}
              <br />
              {shop.cityStateZip}
            </address>
            <div className="rise-in rise-in-4 mt-7">
              <Actions>
                <Button href={shop.mapsHref}>Get directions</Button>
                <Button href="/menu" look="sticker">
                  See the menu
                </Button>
              </Actions>
            </div>
          </div>
          <div className="rise-in rise-in-3 mx-auto w-[210px] -rotate-2 sm:w-[250px] md:w-[280px]">
            <OpenSign />
          </div>
        </div>
      </section>

      <Swirl top="var(--badge)" bottom="var(--strawberry)" />

      <Band ground="strawberry">
        <div className="grid gap-6 md:grid-cols-[1fr_1.25fr]">
          <div className="sticker p-5 sm:p-7">
            <Title as="h2" look="card">
              hours
            </Title>
            <div className="-mx-2 mt-4">
              <HoursTable />
            </div>
          </div>
          <div className="sticker flex flex-col p-5 sm:p-7">
            <Title as="h2" look="card">
              find us
            </Title>
            <p className="mt-1 text-ink-soft">
              {shop.address}, {shop.cityStateZip}
            </p>
            <div className="relative mt-4 min-h-[260px] flex-1 overflow-hidden rounded-[20px] bg-aqua-soft">
              <iframe
                src={shop.mapsEmbed}
                title={`Map showing Mio Social at ${shop.address}, ${shop.town}`}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </Band>

      <Swirl top="var(--strawberry)" bottom="var(--badge)" flip />

      <Band split>
        <figure className="md:-rotate-1">
          <Photo name="trailer" alt="The hot pink Mio Social trailer serving at an outdoor event, with its menu board out front" />
        </figure>
        <div className="text-center md:text-left">
          <Eyebrow>at local events</Eyebrow>
          <Title as="h2" look="section">
            catch the trailer
          </Title>
          <p className="mx-auto mt-4 max-w-md text-lg md:mx-0">{shop.trailer}</p>
          <p className="mx-auto mt-6 max-w-md text-lg font-bold md:mx-0">Questions? Email us or message us on Facebook.</p>
          <p className="mt-2 mb-4 text-lg">
            <TextLink look="teal" href={shop.email.href}>
              {shop.email.display}
            </TextLink>
          </p>
          <Actions>
            <Button href={shop.facebook} look="sticker">
              <FacebookIcon />
              Message us
            </Button>
          </Actions>
        </div>
      </Band>
    </>
  );
}
