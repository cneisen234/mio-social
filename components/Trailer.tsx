import Image from "next/image";
import type { ReactNode } from "react";
import Hatch from "@/components/Hatch";
import OpenSign from "@/components/OpenSign";

/** Their hot pink trailer across the page, its hatch up while they're open. `children`: what's lettered on its side. */
export default function Trailer({ children }: { children: ReactNode }) {
  return (
    <section className="trailer band-dark">
      <div className="trailer-scene">
        <div className="trailer-picture">
          <Image src="/brand/mio-social-trailer.webp" alt="The hot pink Mio Social trailer: drinks along its counter, and the “mio social smoothies &amp; refreshers” banner under the window" fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 155vw, 340vw" />
          <Hatch />
        </div>
      </div>
      <div className="trailer-side">
        <div className="trailer-words">{children}</div>
      </div>
      <div className="trailer-easel">
        <OpenSign look="hours" />
      </div>
    </section>
  );
}
