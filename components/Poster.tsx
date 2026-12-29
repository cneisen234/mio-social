import Image from "next/image";

/** The owners' astronaut logo, framed like their photos. `className`: its place, width and tilt. */
export default function Poster({ sizes, preload = false, className }: { sizes: string; preload?: boolean; className: string }) {
  return (
    <div className={`poster-frame relative z-10 ${className}`}>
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
