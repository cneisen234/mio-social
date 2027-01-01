import Image from "next/image";

/** Their swirl logo, traced from their own cup sticker. `preload`: it's on the screen as the page opens. */
export function Badge({ size, className, preload = false }: { size: number; className: string; preload?: boolean }) {
  return <Image src="/brand/mio-social-badge.webp" alt="Mio Social logo" width={size} height={size} loading={preload ? "eager" : undefined} className={className} />;
}
