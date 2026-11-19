"use client";

import { useEffect, useRef } from "react";

// One popup shell for the store. "sheet": slides up from the bottom on phones,
// a centered card on bigger screens. "side": the bag drawer from the right.
// Escape, a tap outside and the close button all close it; the page behind
// stays put while it's open.

export default function Sheet({
  open,
  onClose,
  label,
  variant = "sheet",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  variant?: "sheet" | "side";
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  // Latest onClose, so re-renders while open don't re-run the open/close effect.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("[data-autofocus], button, a[href]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const side = variant === "side";
  return (
    <div
      className={`fixed inset-0 z-[60] flex ${side ? "items-stretch justify-end" : "items-end justify-center sm:items-center sm:p-4"}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <button type="button" aria-label="Close" tabIndex={-1} className="sheet-scrim absolute inset-0 cursor-default" onClick={onClose} />
      <div
        ref={panel}
        className={
          side
            ? "sheet-side relative flex w-full flex-col sm:max-w-[440px]"
            : "sheet-up relative flex max-h-[92dvh] w-full flex-col rounded-t-[28px] sm:max-h-[88dvh] sm:max-w-[560px] sm:rounded-[28px]"
        }
        style={{
          background: "var(--sticker)",
          borderRadius: side ? "28px 0 0 28px" : undefined,
          boxShadow: "0 -10px 40px rgba(18,54,54,0.25)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** The round close button used at the top of every popup */
export function CloseButton({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--aqua-soft)]"
      style={{ background: "var(--badge)" }}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}

/** − 1 + */
export function QtyStepper({
  value,
  onChange,
  min = 1,
  label,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  label: string;
  size?: "sm" | "md";
}) {
  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const btn = `${box} flex items-center justify-center rounded-full text-xl leading-none transition-colors hover:bg-[var(--strawberry-soft)] disabled:opacity-40`;
  return (
    <div className="inline-flex items-center gap-1 rounded-full p-1" style={{ background: "var(--badge)" }} role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="One less">
        <svg viewBox="0 0 24 24" className="h-4 w-4" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
          <path d="M5 12h14" />
        </svg>
      </button>
      <span className="min-w-[2ch] text-center text-lg font-extrabold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= 20} aria-label="One more">
        <svg viewBox="0 0 24 24" className="h-4 w-4" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
          <path d="M5 12h14M12 5v14" />
        </svg>
      </button>
    </div>
  );
}
