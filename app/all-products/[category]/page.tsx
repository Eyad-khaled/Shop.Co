import type { Metadata } from "next";
import { getProducts } from "@/app/functions/getProducts";
import { Product } from "@/app/interfaces/product";
import FilterBar from "@/components/filterBar";
import FilterMobile from "@/components/FilterMobile";
import PaginationBar from "@/components/Paginationbar";
import ProductGrid from "@/components/ProductGrid";
import ResetFilters from "@/components/ResetFilters";
import SortBar from "@/components/sortBar";
import { SplitReveal } from "@/lib/motion/SplitReveal";
import { CATEGORY_PHOTOS, ISSUES } from "@/lib/presentation";
import { CATEGORY_SEO, pageMeta, SITE } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const seo = CATEGORY_SEO[category];
  if (!seo) return { title: "Category not found", robots: { index: false, follow: true } };
  const photo = CATEGORY_PHOTOS[category];
  // Filtered, sorted and paged views all point their canonical at the plain category page.
  return pageMeta({
    title: seo.title,
    description: seo.description,
    path: `/all-products/${category}`,
    image: photo && { url: photo.img, alt: photo.alt },
  });
}
 
type Category = "clothes" | "electronics" | "accessories" | "furniture"; // all valid keys
const Clothes = async ({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{
    page?: string;
    sub?: string;
    price?: string;
    sort?: string;
  }>
}) => {
  const { category } = await params;
  const { page, sub, price, sort } = await searchParams;

  const activeSubs = sub?.split(",") ?? [];

  const currentPage = Number(page) || 1;
  const categoriesGroups = {
    clothes: [
      "mens-shirts",
      "mens-shoes",

      "womens-dresses",
      "womens-shoes",

      "tops"
    ],
    electronics: [
      "smartphones",
      "laptops",
      "tablets",
      "mobile-accessories"
    ],
    furniture: [
      "furniture",
      "home-decoration",
      "kitchen-accessories"
    ],
    accessories: [
      "womens-bags",
      "womens-watches",
      "womens-jewellery",
      "mens-watches",
      "sunglasses"
    ]
  }
  const products = await getProducts();

  // Type assertion to let TS know this is a valid key
  if (!["clothes", "electronics", "accessories", "furniture"].includes(category)) {
    // handle invalid category (404 page, empty array, etc.)
    return (
      <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-4 px-5 py-24 sm:px-8 lg:px-10">
        <p className="eyebrow">404</p>
        <h1 className="font-serif text-[56px] leading-none">Category not found</h1>
      </div>
    );
  }

  const selectedProducts: Product[] = products[category as Category];
  const selectedSubCategories = categoriesGroups[category as Category]
  console.log('subcategories', selectedSubCategories);
  console.log(selectedProducts);
  // let filteredProducts = selectedProducts;

  // if (activeSubs.length > 0) {
  //   filteredProducts = selectedProducts.filter((p) =>
  //     activeSubs.includes(p.category)
  //   );
  // }
  let filteredProducts = selectedProducts;

  if (activeSubs.length > 0) {
    filteredProducts = filteredProducts.filter(p =>
      activeSubs.includes(p.category)
    );
  }

  if (price) {
    const [min, max] = price.split("-").map(Number);

    filteredProducts = filteredProducts.filter(
      p => p.price >= min && p.price <= max
    );
  }
  if (sort === "price-asc") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => a.price - b.price
    );
  }

  if (sort === "price-desc") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => b.price - a.price
    );
  }

  if (sort === "rating-desc") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => b.rating - a.rating
    );
  }

  if (sort === "title-asc") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => a.title.localeCompare(b.title)
    );
  }
  // console.log(window)
  const ITEMS_PER_PAGE = 6;

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const start = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedProducts = filteredProducts.slice(
    start,
    start + ITEMS_PER_PAGE
  );

  const issue = ISSUES[category];
  const showingFrom = filteredProducts.length === 0 ? 0 : start + 1;
  const showingTo = start + paginatedProducts.length;

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:px-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE.url}/all-products` },
            { "@type": "ListItem", position: 2, name: category[0].toUpperCase() + category.slice(1), item: `${SITE.url}/all-products/${category}` },
          ],
        }}
      />
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-hairline pb-8 pt-10 lg:pb-12 lg:pt-16">
        <div className="flex min-w-0 flex-col gap-4">
          <p className="eyebrow">
            Issue {issue.no} / {category} — {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}
          </p>
          <SplitReveal
            as="h1"
            trigger="mount"
            className="font-serif text-[64px] capitalize leading-[0.86] tracking-[-0.03em] sm:text-[96px] lg:text-[clamp(110px,11vw,168px)]"
          >
            {category}
          </SplitReveal>
        </div>
        <p className="max-w-[320px] font-serif text-[20px] italic leading-snug text-ink/80 lg:text-[22px]">{issue.line}</p>
      </header>

      <div className="flex items-center justify-between gap-4 border-b border-hairline py-3">
        <div className="block lg:hidden">
          <FilterMobile subcategories={selectedSubCategories} />
        </div>
        <p className="eyebrow hidden tabular-nums lg:block">
          Showing {showingFrom}–{showingTo} of {filteredProducts.length}
        </p>
        <SortBar />
      </div>

      <div className="flex gap-12 pt-8 lg:pt-10">
        <aside className="hidden w-[240px] shrink-0 lg:block" aria-label="Filters">
          <div>
            <FilterBar subcategories={selectedSubCategories} />
          </div>
        </aside>

        <section className="products min-w-0 flex-1" aria-label="Products">
          {paginatedProducts.length > 0 && (
            <ProductGrid products={paginatedProducts} revealKey={`${category}|${sub ?? ""}|${price ?? ""}|${sort ?? ""}|${currentPage}`} />
          )}

          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-start gap-6 border-t border-hairline py-16 lg:py-24">
              <p className="eyebrow">0 pieces</p>
              <h2 className="font-serif text-[44px] leading-none lg:text-[64px]">
                Nothing matches <em>these filters.</em>
              </h2>
              <p className="max-w-[420px] text-[15px] leading-relaxed text-ink/70">
                No products match these filters. Widen the price range or clear the filters to see everything.
              </p>
              <ResetFilters variant="inline" />
            </div>
          )}
          {filteredProducts.length > ITEMS_PER_PAGE && (
            <PaginationBar totalPages={totalPages} />
          )}
        </section>
      </div>
    </div>
  );
};

export default Clothes;