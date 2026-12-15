import type { MetadataRoute } from "next";
import { projects, siteSettings } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteSettings.siteUrl;
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
