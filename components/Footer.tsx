import { navLinks, shop } from "@/lib/mio-social";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha-client";
import { mioYear } from "@/lib/time";
import { TextLink } from "./Button";
import HoursList from "./HoursList";
import { FacebookIcon } from "./Icon";
import { Badge } from "./Logo";
import { RecaptchaNote } from "./RecaptchaNote";
import Swirl from "./Swirl";
import Title from "./Title";

/** Kept with the page: Next won't build a page ahead of time that reads the clock by itself. */
async function copyrightYear() {
  "use cache";
  return mioYear();
}

export default async function Footer() {
  const year = await copyrightYear();
  return (
    <footer className="mt-auto bg-ink text-bone">
      {/* starts in the color the page ends in: --footer-swirl, in globals.css */}
      <Swirl top="var(--footer-swirl, var(--badge))" bottom="var(--ink)" flip />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 pb-10 pt-12 md:grid-cols-12 md:pt-16">
        <div className="col-span-2 md:col-span-4">
          <Badge size={96} className="h-24 w-24" />
          <p className="mt-4 max-w-xs text-bone/82">{shop.intro}</p>
        </div>

        <div className="md:col-span-2">
          <Title as="h2" look="column">
            Explore
          </Title>
          <ul className="space-y-2">
            {navLinks.map((l) => (
              <li key={l.href}>
                <TextLink look="footer" href={l.href}>
                  {l.label}
                </TextLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <Title as="h2" look="column">
            Visit
          </Title>
          <address className="not-italic">
            <TextLink look="footer" href={shop.mapsHref}>
              {shop.address}
              <br />
              {shop.cityStateZip}
            </TextLink>
          </address>
        </div>

        <div className="col-span-2 md:col-span-3">
          <Title as="h2" look="column">
            Hours
          </Title>
          <HoursList look="footer" />
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-bone/15 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-bone/70">
          © {year} Mio Social · {shop.town}
        </p>
        <TextLink look="footerIcon" href={shop.facebook}>
          <FacebookIcon />
          Follow us on Facebook
        </TextLink>
        <p className="text-bone/70">
          Website by{" "}
          <TextLink look="credit" href="https://www.kindlingdigital.org/">
            Kindling Digital
          </TextLink>
        </p>
      </div>

      {RECAPTCHA_SITE_KEY && (
        <p className="mx-auto max-w-6xl px-4 pb-6 text-xs text-bone/70">
          <RecaptchaNote />
        </p>
      )}
    </footer>
  );
}
