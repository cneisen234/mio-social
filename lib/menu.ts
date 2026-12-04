import menu from "@/data/menu.json";
import type { CupLook } from "@/components/Cup";

// The drinks on their menu boards (data/menu.json).

export type Drink = { id: string; name: string; look: CupLook };
export type Category = { id: string; title: string; heading: string; boba: boolean; items: Drink[] };
export type BobaFlavor = { id: string; name: string; color: string };

export const categories = menu.categories as Category[];
export const bobaFlavors = menu.boba as BobaFlavor[];

export function findDrink(id: string): Drink | null {
  return categories.flatMap((c) => c.items).find((d) => d.id === id) ?? null;
}
