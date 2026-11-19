"use client";

import { useBag } from "./BagProvider";

// Confirms a drink went into the bag, with a shortcut to it. A white sticker
// with the swirl's four bands down its side.
export default function BagToast() {
  const { toast, setOpen } = useBag();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4" role="status" aria-live="polite">
      {toast ? (
        <div
          key={toast.id}
          className="toast-in pointer-events-auto flex w-full max-w-md items-center gap-3 overflow-hidden rounded-[22px] py-2 pl-3 pr-2 sm:rounded-full sm:pl-2"
          style={{ background: "var(--sticker)", boxShadow: "0 10px 30px rgba(18,54,54,0.25)" }}
        >
          <span
            className="h-9 w-2.5 shrink-0 rounded-full"
            style={{ background: "linear-gradient(180deg, var(--strawberry) 0 25%, var(--peel) 25% 50%, var(--mango) 50% 75%, var(--teal) 75%)" }}
            aria-hidden="true"
          />
          <p className="flex-1 text-[0.95rem] font-bold leading-snug">{toast.text}</p>
          <button type="button" className="btn btn-sticker !min-h-10 !px-4 !text-base" onClick={() => setOpen(true)}>
            View bag
          </button>
        </div>
      ) : null}
    </div>
  );
}
