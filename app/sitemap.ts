import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/mio-social";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/menu`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/visit`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
