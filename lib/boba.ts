// A flavor pressed on the menu lands in the pile at the end of the page.

type Listen = (flavor: string, fromLeft: number) => void;
const piles = new Set<Listen>();

/** `fromLeft`: where on the screen it was pressed, in px. */
export const pourBoba: Listen = (flavor, fromLeft) => piles.forEach((pile) => pile(flavor, fromLeft));

export function onBoba(pile: Listen): () => void {
  piles.add(pile);
  return () => {
    piles.delete(pile);
  };
}
