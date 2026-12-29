import type { ReactNode } from "react";

const GROUNDS = {
  cream: "",
  strawberry: "band-dark bg-strawberry",
  mango: "band-mango bg-mango",
  teal: "band-dark bg-teal-deep text-bone",
};

/** One band across the page, in a color of the swirl. `split`: two halves beside each other. */
export default function Band({ ground = "cream", split = false, children }: { ground?: keyof typeof GROUNDS; split?: boolean; children: ReactNode }) {
  return (
    <section className={`band ${GROUNDS[ground]}`}>
      <div className={`mx-auto max-w-6xl ${split ? "grid items-center gap-10 md:grid-cols-2 md:gap-14" : ""}`}>{children}</div>
    </section>
  );
}
