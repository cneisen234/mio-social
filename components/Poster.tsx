import Image from "next/image";

// The owners' astronaut logo, framed like their photos: a white border, a soft
// shadow and a slight tilt. The swirl stays the main logo.

export default function Poster({ sizes, preload = false, className = "" }: { sizes: string; preload?: boolean; className?: string }) {
  return (
    <div className={`relative z-10 overflow-hidden rounded-[var(--radius)] border-[6px] border-white shadow-[0_18px_36px_rgba(18,54,54,0.26)] md:border-[8px] ${className}`}>
      <Image
        src="/brand/mio-social-astronauts.webp"
        alt="Mio Social Smoothies & Refreshers: two astronauts holding Mio Social drinks"
        width={1740}
        height={904}
        sizes={sizes}
        loading={preload ? "eager" : "lazy"}
        className="h-auto w-full"
      />
    </div>
  );
}
