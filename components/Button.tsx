import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const LOOKS = { berry: "btn-berry", sticker: "btn-sticker", cream: "btn-cream" };

type Pressed = Omit<ComponentProps<"button">, "className">;
type Goes = Omit<ComponentProps<typeof Link>, "className" | "href"> & { href: string };

/** Another website opens beside this one. */
const beside = (href: string) => href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer", prefetch: false };

/** Every button on the site. With an `href` it goes to a page. `cream`: for the dark bands. `wide`: as wide as what it stands in. */
export function Button({ look = "berry", compact = false, wide = false, ...rest }: { look?: keyof typeof LOOKS; compact?: boolean; wide?: boolean } & (Pressed | Goes)) {
  const className = `btn ${LOOKS[look]}${compact ? " btn-compact" : ""}${wide ? " w-full" : ""}`;
  return "href" in rest ? <Link {...rest} {...beside(rest.href)} className={className} /> : <button type="button" {...rest} className={className} />;
}

const LINK_LOOKS = {
  teal: "link",
  footer: "hover:text-mango",
  footerIcon: "inline-flex items-center gap-2 hover:text-mango",
  credit: "font-semibold text-mango hover:underline",
  underlined: "underline",
};

/** A link in or under a text. */
export function TextLink({ look, ...rest }: { look: keyof typeof LINK_LOOKS } & Goes) {
  return <Link {...rest} {...beside(rest.href)} className={LINK_LOOKS[look]} />;
}

const PLACES = { side: "justify-center md:justify-start", middle: "justify-center", left: "" };

/** Buttons next to each other. `side`: in the middle on a phone, at the left beside a photo. */
export const Actions = ({ place = "side", children }: { place?: keyof typeof PLACES; children: ReactNode }) => <div className={`flex flex-wrap gap-3 ${PLACES[place]}`}>{children}</div>;
