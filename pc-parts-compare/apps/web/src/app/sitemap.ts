import type { MetadataRoute } from "next";
import { getCategories, getAllPartMpns } from "@/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

  const [categories, mpns] = await Promise.all([
    getCategories(),
    getAllPartMpns(),
  ]);

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/builder`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    ...categories.map((c) => ({
      url:             `${baseUrl}/${c.slug}`,
      lastModified:    new Date(),
      changeFrequency: "daily" as const,
      priority:        0.8,
    })),
    ...mpns.map((mpn) => ({
      url:             `${baseUrl}/parts/${encodeURIComponent(mpn)}`,
      lastModified:    new Date(),
      changeFrequency: "daily" as const,
      priority:        0.6,
    })),
  ];
}
