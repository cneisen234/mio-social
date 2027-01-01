import menu from "@/data/menu.json";

export type Drink = { id: string; name: string; tint: string };
export type Category = { id: string; title: string; items: Drink[] };

export const categories = menu.categories as Category[];
export const bobaFlavors = menu.boba;
export const otherAddOns = menu.otherAddOns;

export function findDrink(id: string): Drink | null {
  return categories.flatMap((c) => c.items).find((d) => d.id === id) ?? null;
}
