import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://victorbalaban.github.io/visual-diff-detector/",
      lastModified: new Date("2026-12-07"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
