"use client";

import Link from "next/link";
import Cup from "@/components/Cup";
import Sheet, { CloseButton, QtyStepper } from "./Sheet";
import { useBag } from "./BagProvider";
import { findBoba, findDrink, money, unitCents } from "@/lib/store";

export default function BagDrawer() {
  const { lines, count, subtotalCents, open, setOpen, setQty, remove } = useBag();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onClose={close} label="Your bag" variant="side">
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
        <h2 className="text-[2rem] lowercase">your bag</h2>
        <CloseButton onClick={close} label="Close bag" />
      </div>

      {count === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center">
          <Cup look={{ top: "#FFFFFF", bottom: "#FFFFFF", lid: "flat" }} className="h-36 w-auto opacity-80" />
          <p className="mt-5 font-[family-name:var(--font-sniglet)] text-2xl">Your bag is empty</p>
          <p className="mt-1" style={{ color: "var(--ink-soft)" }}>
            Pick a drink to get started.
          </p>
          <button type="button" className="btn btn-sticker mt-6" onClick={close}>
            Back to the menu
          </button>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y overflow-y-auto px-5 sm:px-6" style={{ borderColor: "var(--rim)" }}>
            {lines.map((l) => {
              const found = findDrink(l.drinkId);
              if (!found) return null;
              const flavor = findBoba(l.bobaId);
              return (
                <li key={l.key} className="flex gap-4 py-4" style={{ borderColor: "var(--rim)" }}>
                  <div
                    className="flex h-[88px] w-[72px] shrink-0 items-end justify-center rounded-2xl pt-1"
                    style={{ background: `color-mix(in srgb, ${found.drink.look.top} 22%, white)` }}
                  >
                    <Cup look={{ ...found.drink.look, boba: flavor?.color }} className="h-full w-auto" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-[family-name:var(--font-sniglet)] text-lg leading-tight">{found.drink.name}</p>
                        <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
                          {found.category.title}
                          {flavor ? ` · ${flavor.name} boba` : ""}
                        </p>
                      </div>
                      <p className="font-extrabold tabular-nums">{money(unitCents(found.drink, l.bobaId) * l.qty)}</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <QtyStepper value={l.qty} onChange={(v) => setQty(l.key, v)} label={`How many ${found.drink.name}`} size="sm" />
                      <button
                        type="button"
                        onClick={() => remove(l.key)}
                        className="rounded-full px-3 py-2 text-sm font-bold underline underline-offset-2 hover:text-[var(--strawberry-deep)]"
                        aria-label={`Remove ${found.drink.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="border-t px-5 pb-6 pt-4 sm:px-6" style={{ borderColor: "var(--rim)" }}>
            <div className="flex items-baseline justify-between">
              <span className="font-[family-name:var(--font-sniglet)] text-xl">Subtotal</span>
              <span className="text-xl font-extrabold tabular-nums">{money(subtotalCents)}</span>
            </div>
            <p className="mt-1 text-sm" style={{ color: "var(--ink-soft)" }}>
              Tax is added at checkout. Pick up at the shop.
            </p>
            <Link href="/order/checkout" className="btn btn-berry mt-4 w-full" onClick={close}>
              Checkout
            </Link>
          </div>
        </>
      )}
    </Sheet>
  );
}
