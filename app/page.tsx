import { getProducts } from "./functions/getProducts";
import { Product } from "./interfaces/product";
import { HomeHero } from "@/components/home/HomeHero";
import { Manifesto } from "@/components/home/Manifesto";
import { Chapters, type Chapter } from "@/components/home/Chapters";
import { Selection } from "@/components/home/Selection";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { CATEGORY_PHOTOS } from "@/lib/presentation";
import { JsonLd } from "@/components/JsonLd";
import { pageMeta, SITE } from "@/lib/site";

export const metadata = pageMeta({ title: SITE.title, description: SITE.description, path: "/" });


const byRating = (a: Product, b: Product) => b.rating - a.rating;

const Home = async () => {
  const groups = await getProducts();
  const order = ["clothes", "electronics", "furniture", "accessories"] as const;

  const chapters: Chapter[] = order.map((name) => ({ name, count: groups[name].length, ...CATEGORY_PHOTOS[name] }));
  // Two best-rated pieces from each chapter.
  const selection = order.flatMap((name) => [...groups[name]].sort(byRating).slice(0, 2));

  const all = order.flatMap((name) => groups[name]);
  const brandCounts = all.reduce<Record<string, number>>((acc, p) => {
    if (p.brand) acc[p.brand] = (acc[p.brand] ?? 0) + 1;
    return acc;
  }, {});
  const brands = Object.entries(brandCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([brand]) => brand);

  const stats = [
    { value: all.length, label: "Pieces in store" },
    { value: order.length, label: "Chapters" },
    { value: Object.keys(brandCounts).length, label: "Brands" },
    { value: new Set(all.map((p) => p.category)).size, label: "Subcategories" },
  ];

  return (
    <div>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "OnlineStore",
            name: SITE.name,
            slogan: SITE.tagline,
            url: SITE.url,
            logo: `${SITE.url}/icon.png`,
            description: SITE.description,
          },
          { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: SITE.url },
        ]}
      />
      <HomeHero pieces={all.length} />
      <Manifesto stats={stats} />
      <Chapters chapters={chapters} />
      <Selection products={selection} />
      <BrandMarquee brands={brands} />
    </div>
  );
};

export default Home;
