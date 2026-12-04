import type { Metadata } from "next";
import Link from "next/link";
import Cup from "@/components/Cup";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page isn’t here. See the Mio Social menu, or head back home.",
};

// 404: an empty Mio Social cup, tipped on its side.
export default function NotFound() {
  return (
    <section className="px-4 pb-20 pt-14 text-center md:pt-20">
      <div className="mx-auto max-w-xl">
        <div className="relative mx-auto h-[170px] w-[220px]" aria-hidden="true">
          <Cup look={{ top: "#FFFFFF", bottom: "#FFFFFF", lid: "dome" }} className="absolute bottom-[-22px] left-1/2 h-[150px] w-auto -translate-x-1/2 rotate-[78deg]" />
          {/* the table it's lying on: the swirl's four bands */}
          <span
            className="absolute inset-x-6 bottom-0 h-2 rounded-full"
            style={{ background: "linear-gradient(90deg, var(--strawberry) 0 25%, var(--peel) 25% 50%, var(--mango) 50% 75%, var(--teal) 75%)" }}
          />
        </div>
        <h1 className="mt-8 text-[clamp(2.8rem,8vw,4.6rem)] lowercase">this cup’s empty</h1>
        <p className="mx-auto mt-4 max-w-sm text-lg" style={{ color: "var(--ink-soft)" }}>
          That page isn’t on the menu. Pick something fresh instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-berry">
            Back home
          </Link>
          <Link href="/menu" className="btn btn-sticker">
            See the menu
          </Link>
        </div>
      </div>
    </section>
  );
}
