"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "./Logo";
import { shop } from "@/lib/mio-social";

type NavLink = { href: string; label: string };

export default function Navigation({ links }: { links: readonly NavLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock the page behind the phone menu; Escape closes it.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className="sticky top-0 z-50 transition-[background-color,box-shadow] duration-200"
      style={{
        backgroundColor: scrolled || open ? "rgba(249,249,243,0.92)" : "rgba(249,249,243,0)",
        backdropFilter: scrolled ? "blur(10px)" : undefined,
        WebkitBackdropFilter: scrolled ? "blur(10px)" : undefined,
        boxShadow: scrolled ? "0 1px 0 var(--rim)" : "none",
      }}
    >
      <nav className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4" aria-label="Main">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Badge size={52} preload className="h-[52px] w-[52px] drop-shadow-sm" />
          <span className="whitespace-nowrap font-[family-name:var(--font-nunito)] text-[1.45rem] font-black lowercase leading-none tracking-tight">
            mio social
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className="relative block rounded-full px-4 py-2 font-[family-name:var(--font-sniglet)] text-[1.08rem] transition-colors hover:text-[var(--strawberry-deep)]"
                >
                  {l.label}
                  {/* the swirl's four bands, as a little ribbon under the current page */}
                  {active ? (
                    <span
                      className="absolute bottom-0 left-1/2 h-[5px] w-7 -translate-x-1/2 rounded-full"
                      style={{ background: "linear-gradient(90deg, var(--strawberry) 0 25%, var(--peel) 25% 50%, var(--mango) 50% 75%, var(--teal) 75%)" }}
                      aria-hidden="true"
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <a href={shop.mapsHref} target="_blank" rel="noopener noreferrer" className="btn btn-berry hidden !min-h-[2.75rem] !px-5 md:inline-flex">
            Get directions
          </a>
          <button
            type="button"
            className="relative flex h-11 w-11 items-center justify-center rounded-full md:hidden"
            style={{ background: open ? "var(--ink)" : "var(--sticker)", boxShadow: "var(--shadow-button)" }}
            aria-expanded={open}
            aria-controls="phone-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-4 w-5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="absolute left-0 h-[2.5px] w-5 rounded-full transition-all duration-200"
                  style={{
                    background: open ? "var(--bone)" : "var(--ink)",
                    top: open ? 7 : i * 7,
                    opacity: open && i === 1 ? 0 : 1,
                    transform: open ? `rotate(${i === 0 ? 45 : i === 2 ? -45 : 0}deg)` : "none",
                  }}
                />
              ))}
            </span>
          </button>
        </div>
      </nav>

      {/* Phone menu */}
      {open ? (
        <div id="phone-menu" className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto md:hidden" style={{ background: "var(--badge)" }}>
          <div className="flex min-h-full flex-col px-6 pb-8 pt-6">
            <ul className="flex flex-col gap-1">
              {links.map((l, i) => {
                const active = isActive(l.href);
                return (
                  <li key={l.href} className="rise-in" style={{ animationDelay: `${i * 60}ms` }}>
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className="flex items-center gap-3 py-3 font-[family-name:var(--font-nunito)] text-[2.1rem] font-black lowercase leading-none"
                      style={{ color: active ? "var(--strawberry-deep)" : "var(--ink)" }}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="rise-in mt-auto pt-10" style={{ animationDelay: `${links.length * 60}ms` }}>
              <a href={shop.mapsHref} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="btn btn-berry w-full">
                Get directions
              </a>
              <p className="mt-5 text-center text-sm" style={{ color: "var(--ink-soft)" }}>
                {shop.address}, {shop.cityStateZip}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
