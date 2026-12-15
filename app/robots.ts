import type { MetadataRoute } from "next";
import { siteSettings } from "@/lib/content";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: `${siteSettings.siteUrl}/sitemap.xml`, host: siteSettings.siteUrl };
}
