import menu from "@/data/menu.json";
import type { CupLook } from "@/components/Cup";

// The demo store's menu and money math (data/menu.json). Nothing is charged:
// this is a working stand-in for the real ordering flow.

export type Drink = { id: string; name: string; priceCents: number; look: CupLook };
export type Category = { id: string; title: string; heading: string; boba: boolean; items: Drink[] };
export type BobaFlavor = { id: string; name: string; color: string };

export const categories = menu.categories as Category[];
export const boba = menu.boba as { priceCents: number; flavors: BobaFlavor[] };

export const MI_SALES_TAX = 0.06; // Michigan's sales tax on prepared food and drinks

export function findDrink(id: string): { drink: Drink; category: Category } | null {
  for (const category of categories) {
    const drink = category.items.find((d) => d.id === id);
    if (drink) return { drink, category };
  }
  return null;
}

export function findBoba(id: string | null): BobaFlavor | null {
  return id ? (boba.flavors.find((f) => f.id === id) ?? null) : null;
}

/** Price of one drink with its boba choice */
export function unitCents(drink: Drink, bobaId: string | null) {
  return drink.priceCents + (bobaId ? boba.priceCents : 0);
}

export function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}
