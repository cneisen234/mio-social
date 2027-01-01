"use client";

import { usePathname } from "next/navigation";
import Swirl from "@/components/Swirl";

/** The ribbon into the footer, starting in the color the page ends in. By its address: Next keeps the page before it in the document, hidden. */
export default function FooterSwirl() {
  const endsInTeal = usePathname() === "/";
  return <Swirl top={endsInTeal ? "var(--teal-deep)" : "var(--badge)"} bottom="var(--ink)" flip />;
}
