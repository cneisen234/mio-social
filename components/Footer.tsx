import Link from "next/link";
import { Badge } from "./Logo";
import Swirl from "./Swirl";
import { shop, navLinks } from "@/lib/mio-social";
import { hoursRows } from "@/lib/time";

// The copyright year, cached with the page (Cache Components won't prerender a
// bare `new Date()`); it refreshes whenever the cache does.
async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

const heading = "font-[family-name:var(--font-sniglet)] text-xl font-normal tracking-normal mb-3";

export default async function Footer() {
  const year = await copyrightYear();
  return (
    <footer className="mt-auto" style={{ background: "var(--ink)", color: "var(--bone)" }}>
      {/* the swirl carries the page's last color into the footer (cream unless
          the page ends on a colored band: see --footer-swirl in globals.css) */}
      <Swirl top="var(--footer-swirl, var(--badge))" bottom="var(--ink)" flip />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 pb-10 pt-12 md:grid-cols-12 md:pt-16">
        <div className="col-span-2 md:col-span-4">
          <Badge size={96} className="h-24 w-24" />
          <p className="mt-4 max-w-xs" style={{ color: "rgba(249,249,243,0.82)" }}>
            {shop.intro}
          </p>
        </div>

        <div className="md:col-span-2">
          <h2 className={heading}>Explore</h2>
          <ul className="space-y-2">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-[var(--mango)]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className={heading}>Visit</h2>
          <address className="not-italic">
            <a href={shop.mapsHref} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--mango)]">
              {shop.address}
              <br />
              {shop.cityStateZip}
            </a>
          </address>
        </div>

        <div className="col-span-2 md:col-span-3">
          <h2 className={heading}>
            Hours
          </h2>
          <dl className="space-y-1.5">
            {hoursRows().map((r) => (
              <div key={r.days} className="flex justify-between gap-4">
                <dt style={{ color: "rgba(249,249,243,0.82)" }}>{r.days}</dt>
                <dd className="font-semibold">{r.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "rgba(249,249,243,0.15)" }}>
        <p style={{ color: "rgba(249,249,243,0.7)" }}>
          © {year} Mio Social · {shop.town}
        </p>
        <a href={shop.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-[var(--mango)]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" />
          </svg>
          Follow us on Facebook
        </a>
        <p style={{ color: "rgba(249,249,243,0.7)" }}>
          Website by{" "}
          <a href="https://www.kindlingdigital.org/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--mango)] hover:underline">
            Kindling Digital
          </a>
        </p>
      </div>

      {/* Google's required notice; it stands in for the floating reCAPTCHA badge */}
      {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ? (
        <p className="mx-auto max-w-6xl px-4 pb-6 text-xs" style={{ color: "rgba(249,249,243,0.7)" }}>
          Protected by reCAPTCHA. The Google{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      ) : null}
    </footer>
  );
}
