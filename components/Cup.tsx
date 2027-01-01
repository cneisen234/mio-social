import Image from "next/image";

/** One of their drinks, drawn: the shop has no photos of them yet. `drink`: its id in data/menu.json. */
export default function Cup({ drink, sizes, className }: { drink: string; sizes: string; className: string }) {
  return <Image src={`/drinks/${drink}.webp`} alt="" width={480} height={826} sizes={sizes} className={className} />;
}
