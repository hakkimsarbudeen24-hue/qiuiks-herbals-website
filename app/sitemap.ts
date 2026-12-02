
import type { MetadataRoute } from "next";
import { supabase } from "@/Lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://qiuiksherbals.netlify.app";

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/our-story`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  if (!supabase) {
    return staticPages;
  }

  const { data: products, error } = await supabase
    .from("products")
    .select("slug, updated_at")
    .eq("is_active", true)
    .not("slug", "is", null);

  if (error) {
    console.error("Sitemap products fetch failed:", error.message);
    return staticPages;
  }

  const productPages: MetadataRoute.Sitemap = (products ?? [])
    .filter((product) => product.slug)
    .map((product) => ({
      url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
      ...(product.updated_at &&
      !Number.isNaN(Date.parse(product.updated_at))
        ? { lastModified: new Date(product.updated_at) }
        : {}),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  return [...staticPages, ...productPages];
}
