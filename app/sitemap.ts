import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/mio-social";

// Every page, so Pilot Light (and search engines) read them all
// (docs/site-conventions.md §6). Pages are added here as they're built.

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/menu`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/visit`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
