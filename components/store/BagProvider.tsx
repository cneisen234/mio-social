"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { findDrink, unitCents } from "@/lib/store";

// The bag: kept in this browser only (localStorage), shared by the order and
// checkout pages. The server always renders an empty bag; the browser fills it
// in after hydration, so the two never disagree.

export type BagLine = { key: string; drinkId: string; bobaId: string | null; qty: number };

const KEY = "mio-social-bag";
const EMPTY: BagLine[] = [];
let lines: BagLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): BagLine[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as BagLine[]) : [];
    // drop anything no longer on the menu
    return Array.isArray(parsed) ? parsed.filter((l) => findDrink(l.drinkId) && l.qty > 0) : [];
  } catch {
    return [];
  }
}

const store = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        lines = read();
        fn();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(fn);
      window.removeEventListener("storage", onStorage);
    };
  },
  get() {
    if (!loaded) {
      lines = read();
      loaded = true;
    }
    return lines;
  },
  set(next: BagLine[]) {
    lines = next;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* private mode: the bag still works for this visit */
    }
    listeners.forEach((fn) => fn());
  },
};

type Toast = { id: number; text: string };

type BagApi = {
  lines: BagLine[];
  count: number;
  subtotalCents: number;
  add: (drinkId: string, bobaId: string | null, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  toast: Toast | null;
};

const BagContext = createContext<BagApi | null>(null);

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error("useBag must be used inside <BagProvider>");
  return ctx;
}

export default function BagProvider({ children }: { children: React.ReactNode }) {
  const bag = useSyncExternalStore(store.subscribe, store.get, () => EMPTY);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const add = useCallback(
    (drinkId: string, bobaId: string | null, qty: number) => {
      const key = `${drinkId}|${bobaId ?? ""}`;
      const current = store.get();
      const existing = current.find((l) => l.key === key);
      store.set(
        existing
          ? current.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + qty) } : l))
          : [...current, { key, drinkId, bobaId, qty }],
      );
      const name = findDrink(drinkId)?.drink.name ?? "Drink";
      showToast(qty > 1 ? `${qty} ${name} added to your bag` : `${name} added to your bag`);
    },
    [showToast],
  );

  const api = useMemo<BagApi>(() => {
    let count = 0;
    let subtotalCents = 0;
    for (const l of bag) {
      const found = findDrink(l.drinkId);
      if (!found) continue;
      count += l.qty;
      subtotalCents += unitCents(found.drink, l.bobaId) * l.qty;
    }
    return {
      lines: bag,
      count,
      subtotalCents,
      add,
      setQty: (key, qty) =>
        store.set(qty <= 0 ? store.get().filter((l) => l.key !== key) : store.get().map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l))),
      remove: (key) => store.set(store.get().filter((l) => l.key !== key)),
      clear: () => store.set(EMPTY),
      open,
      setOpen,
      toast,
    };
  }, [bag, add, open, toast]);

  return <BagContext.Provider value={api}>{children}</BagContext.Provider>;
}
