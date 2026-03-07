import type { MetadataRoute } from "next";
import { siteOrigin } from "src/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: siteOrigin,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteOrigin}/leaderboard`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
