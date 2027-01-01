import type { ReactNode } from "react";

const LOOKS = {
  home: "rise-in rise-in-2 mt-3 text-[clamp(3.1rem,8.6vw,6.2rem)] lowercase",
  about: "rise-in rise-in-2 mt-3 text-[clamp(3rem,7.6vw,5.6rem)] lowercase",
  menu: "rise-in mt-2 text-[clamp(3rem,8vw,5.4rem)] lowercase",
  message: "text-[clamp(2.8rem,8vw,4.6rem)] lowercase",
  section: "[.eyebrow+&]:mt-2 text-[clamp(2.2rem,5vw,3.4rem)] lowercase",
  visit: "rise-in rise-in-2 mt-1 text-[clamp(3rem,5.4vw,4.9rem)] lowercase",
  saying: "[.eyebrow+&]:mt-2 text-[clamp(2rem,4.4vw,3.1rem)]",
  drinks: "[.eyebrow+&]:mt-1 text-[clamp(2rem,4.6vw,3rem)] lowercase",
  card: "text-[2rem] lowercase",
  pair: "text-[1.9rem]",
  part: "text-2xl",
  column: "mb-3 font-heading text-xl font-normal tracking-normal",
};

/** Every title on the site. `look`: its size, and the room above it. */
export default function Title({ as: Tag, look, children }: { as: "h1" | "h2" | "h3"; look: keyof typeof LOOKS; children: ReactNode }) {
  return <Tag className={LOOKS[look]}>{children}</Tag>;
}

const COLORS = { berry: "", berryInk: "text-strawberry-ink", ink: "text-ink", mango: "text-mango-light", white: "text-sticker" };

/** The small label over a title. `rise`: comes in as the page opens. */
export const Eyebrow = ({ color = "berry", rise = false, children }: { color?: keyof typeof COLORS; rise?: boolean; children: ReactNode }) => <p className={`eyebrow ${COLORS[color]}${rise ? " rise-in" : ""}`}>{children}</p>;
