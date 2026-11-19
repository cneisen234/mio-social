import type { MetadataRoute } from "next";

// Every page, so Pilot Light (and search engines) read them all
// (docs/site-conventions.md §6). Pages are added here as they're built.
// The address is a stand-in until the site has its real domain.
const SITE = "https://miosocial.example";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/order`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/visit`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
