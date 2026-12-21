import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { getProducts } from "@/app/functions/getProducts";
import { ShopIndex, type ShopCategory } from "@/components/ShopIndex";
import { CATEGORY_PHOTOS } from "@/lib/presentation";

export const metadata: Metadata = pageMeta({
  title: "Shop all — clothing, accessories, tech & home",
  description: "Browse every category at Shop.co: clothing, accessories, electronics and furniture, with filters for price and type.",
  path: "/all-products",
});

const ORDER = ["clothes", "electronics", "furniture", "accessories"] as const;

/** Every category on one page: the destination for the nav's "Shop" link away from the home page. */
const AllProducts = async () => {
  const groups = await getProducts();
  const categories: ShopCategory[] = ORDER.map((name) => ({
    name,
    count: groups[name].length,
    subs: [...new Set(groups[name].map((p) => p.category))],
    ...CATEGORY_PHOTOS[name],
  }));
  const total = categories.reduce((sum, c) => sum + c.count, 0);
  return <ShopIndex categories={categories} total={total} />;
};

export default AllProducts;
