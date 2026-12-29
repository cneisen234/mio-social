import type { ReactNode } from "react";
import { Actions } from "./Button";
import Cup from "./Cup";
import Title from "./Title";

/** A whole page with only one thing to say, under an empty cup tipped on its side. */
export default function Message({ title, buttons, children }: { title: string; buttons: ReactNode; children: ReactNode }) {
  return (
    <section className="px-4 pb-20 pt-14 text-center md:pt-20">
      <div className="mx-auto max-w-xl">
        <div className="relative mx-auto mb-8 h-[170px] w-[220px]" aria-hidden="true">
          <Cup look={{ top: "var(--sticker)", bottom: "var(--sticker)", lid: "dome" }} className="absolute bottom-[-22px] left-1/2 h-[150px] w-auto -translate-x-1/2 rotate-[78deg]" />
          <span className="swirl-line absolute inset-x-6 bottom-0 h-2 rounded-full" />
        </div>
        <Title as="h1" look="message">
          {title}
        </Title>
        <p className="mx-auto mt-4 mb-8 max-w-sm text-lg text-ink-soft">{children}</p>
        <Actions place="middle">{buttons}</Actions>
      </div>
    </section>
  );
}
