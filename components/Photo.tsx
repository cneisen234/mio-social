import Image from "next/image";

const PHOTOS = {
  crew: { src: "/photos/mio-social-crew.webp", shape: "aspect-[1100/709]" },
  trailer: { src: "/photos/pink-trailer.webp", shape: "aspect-[1170/696]" },
  trailerSky: { src: "/photos/trailer-sky.webp", shape: "aspect-[1600/1377]" },
};

/** One of their photos, in the site's white frame. */
export default function Photo({ name, alt }: { name: keyof typeof PHOTOS; alt: string }) {
  const { src, shape } = PHOTOS[name];
  return (
    <div className={`photo-frame relative ${shape}`}>
      <Image src={src} alt={alt} fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
    </div>
  );
}
