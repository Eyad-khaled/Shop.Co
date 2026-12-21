/**
 * Re-derives what the listing page should show, straight from the same API the app uses.
 * Mirrors app/all-products/[category]/page.tsx so the tests check the app's real behaviour.
 */
export type ApiProduct = { id: number; title: string; price: number; rating: number; category: string; discountPercentage: number };

export const GROUPS = {
  clothes: ["mens-shirts", "mens-shoes", "womens-dresses", "womens-shoes", "tops"],
  electronics: ["smartphones", "laptops", "tablets", "mobile-accessories"],
  furniture: ["furniture", "home-decoration", "kitchen-accessories"],
  accessories: ["womens-bags", "womens-jewellery", "sunglasses", "mens-watches", "womens-watches"],
} as const;

export type Group = keyof typeof GROUPS;
export const PER_PAGE = 6;

let cache: ApiProduct[] | null = null;
export const allProducts = async () => {
  if (!cache) {
    const res = await fetch("https://dummyjson.com/products?limit=200");
    cache = (await res.json()).products as ApiProduct[];
  }
  return cache;
};

export const expectedIds = async (
  group: Group,
  { sub, price, sort, page = 1 }: { sub?: string[]; price?: [number, number]; sort?: string; page?: number } = {},
) => {
  let list = (await allProducts()).filter((p) => (GROUPS[group] as readonly string[]).includes(p.category));
  if (sub?.length) list = list.filter((p) => sub.includes(p.category));
  if (price) list = list.filter((p) => p.price >= price[0] && p.price <= price[1]);
  if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  if (sort === "rating-desc") list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === "title-asc") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  return { total: list.length, ids: list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => p.id) };
};
