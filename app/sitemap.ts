import type { MetadataRoute } from "next";
import { getProducts } from "@/app/functions/getProducts";
import { SITE } from "@/lib/site";

const CATEGORIES = ["clothes", "electronics", "furniture", "accessories"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const groups = await getProducts();
  const products = Object.values(groups).flat();
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/all-products`, changeFrequency: "weekly", priority: 0.9 },
    ...CATEGORIES.map((c) => ({ url: `${SITE.url}/all-products/${c}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({
      url: `${SITE.url}/product/${p.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      images: p.images?.slice(0, 3),
    })),
  ];
}
