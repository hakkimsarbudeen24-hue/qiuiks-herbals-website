
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://qiuiksherbals.netlify.app/",
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://qiuiksherbals.netlify.app/our-story",
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
