import Image from "next/image";

/** Their swirl logo, traced from their own cup sticker. */
export function Badge({ size, className, preload = false }: { size: number; className: string; preload?: boolean }) {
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
