import Image from "next/image";
import { WORDMARK_PATHS, WORDMARK_VIEWBOX } from "./wordmark-paths";

/**
 * The Mio Social badge: their swirl logo, traced from their own cup-sticker art
 * into flat color layers (public/brand/mio-social-badge.svg). Served as a file
 * so the browser caches it once for every page.
 */
export function Badge({
  size,
  className = "",
  preload = false,
}: {
  size: number;
  className?: string;
  preload?: boolean;
}) {
  return (
    <Image
      src="/brand/mio-social-badge.svg"
      alt="Mio Social logo"
      width={size}
      height={size}
      unoptimized
      loading={preload ? "eager" : undefined}
      fetchPriority={preload ? "high" : undefined}
      className={className}
    />
  );
}

/** The "mio social smoothie" lettering on its own, traced from the logo. */
export function Wordmark({ className = "", color = "#fff" }: { className?: string; color?: string }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} role="img" aria-label="mio social smoothie">
      <path d={WORDMARK_PATHS.join(" ")} fill={color} fillRule="evenodd" />
    </svg>
  );
}
