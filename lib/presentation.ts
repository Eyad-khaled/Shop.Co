/**
 * Display-only helpers for the storefront: labels, copy and price formatting.
 * Nothing here filters, sorts or changes data; it only decides how values read on screen.
 */
import type { Product } from "@/app/interfaces/product";

const SUB_LABELS: Record<string, string> = {
  "mens-shirts": "Men’s shirts",
  "mens-shoes": "Men’s shoes",
  "womens-dresses": "Dresses",
  "womens-shoes": "Women’s shoes",
  tops: "Tops",
  smartphones: "Smartphones",
  laptops: "Laptops",
  tablets: "Tablets",
  "mobile-accessories": "Mobile accessories",
  furniture: "Furniture",
  "home-decoration": "Home decoration",
  "kitchen-accessories": "Kitchen",
  "womens-bags": "Bags",
  "womens-jewellery": "Jewellery",
  sunglasses: "Sunglasses",
  "mens-watches": "Men’s watches",
  "womens-watches": "Women’s watches",
};

export const subLabel = (slug: string) =>
  SUB_LABELS[slug] ?? slug.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** Editorial framing for each category group: issue number and a one-line standfirst. */
export const ISSUES: Record<string, { no: string; line: string }> = {
  clothes: { no: "01", line: "Dress bold. Wear your style." },
  electronics: { no: "02", line: "Power up with the latest tech." },
  furniture: { no: "03", line: "Turn every room into home." },
  accessories: { no: "04", line: "The finishing touch that matters." },
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatPrice = (value: number) => usd.format(value);

/** Same formula the product page and cart already use. */
export const salePrice = (p: Pick<Product, "price" | "discountPercentage">) =>
  p.price * ((100 - p.discountPercentage) / 100);

/** Same rounding the product page already uses for its badge. */
export const discountBadge = (p: Pick<Product, "discountPercentage">) => Math.ceil(p.discountPercentage);

export const plateNumber = (id: number) => String(id).padStart(3, "0");

/** Some products have no brand in the API; fall back to their subcategory. */
export const brandOrCategory = (p: Pick<Product, "brand" | "category">) => p.brand || subLabel(p.category);
