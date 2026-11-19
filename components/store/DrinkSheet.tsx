"use client";

import { useState } from "react";
import Cup from "@/components/Cup";
import Sheet, { CloseButton, QtyStepper } from "./Sheet";
import { useBag } from "./BagProvider";
import { boba, money, unitCents, type Category, type Drink } from "@/lib/store";

// Pick a drink's boba and how many, then add it to the bag. The cup at the top
// fills with the boba as you choose it.

export default function DrinkSheet({
  drink,
  category,
  onClose,
}: {
  drink: Drink | null;
  category: Category | null;
  onClose: () => void;
}) {
  return (
    <Sheet open={!!drink} onClose={onClose} label={drink ? `Add ${drink.name}` : "Add a drink"}>
      {/* keyed so each drink starts fresh */}
      {drink && category ? <Picker key={drink.id} drink={drink} category={category} onClose={onClose} /> : null}
    </Sheet>
  );
}

function Picker({ drink, category, onClose }: { drink: Drink; category: Category; onClose: () => void }) {
  const { add } = useBag();
  const [bobaId, setBobaId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const flavor = boba.flavors.find((f) => f.id === bobaId);
  const total = unitCents(drink, bobaId) * qty;

  return (
    <>
      <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
        <div>
          <p className="eyebrow">{category.title}</p>
          <h2 className="mt-1 text-[2rem] lowercase sm:text-[2.4rem]">{drink.name}</h2>
          <p className="mt-1 text-lg font-bold" style={{ color: "var(--ink-soft)" }}>
            {money(drink.priceCents)}
          </p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="overflow-y-auto px-5 pb-4 sm:px-7">
        <div
          className="mx-auto mt-3 flex h-[180px] w-full items-end justify-center rounded-[var(--radius)] pt-4 sm:h-[210px]"
          style={{ background: `color-mix(in srgb, ${drink.look.top} 22%, white)` }}
        >
          <Cup look={{ ...drink.look, boba: flavor?.color }} className="h-full w-auto" />
        </div>

        {category.boba ? (
          <fieldset className="mt-6">
            <legend className="flex w-full items-baseline justify-between font-[family-name:var(--font-sniglet)] text-xl">
              Add boba
              <span className="font-[family-name:var(--font-nunito-sans)] text-base font-bold" style={{ color: "var(--ink-soft)" }}>
                +{money(boba.priceCents)}
              </span>
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[{ id: null, name: "No boba", color: null as string | null }, ...boba.flavors].map((f) => {
                const on = bobaId === f.id;
                return (
                  <button
                    key={f.id ?? "none"}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setBobaId(f.id)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-full px-3 text-[0.95rem] font-bold transition-colors"
                    style={{
                      background: on ? "var(--ink)" : "var(--badge)",
                      color: on ? "var(--bone)" : "var(--ink)",
                    }}
                  >
                    {f.color ? <span className="h-3.5 w-3.5 rounded-full" style={{ background: f.color }} aria-hidden="true" /> : null}
                    {f.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}
      </div>

      <div className="flex items-center gap-3 border-t px-5 py-4 sm:px-7" style={{ borderColor: "var(--rim)" }}>
        <QtyStepper value={qty} onChange={setQty} label="How many" />
        <button
          type="button"
          className="btn btn-berry flex-1"
          onClick={() => {
            add(drink.id, bobaId, qty);
            onClose();
          }}
        >
          Add to bag · {money(total)}
        </button>
      </div>
    </>
  );
}
