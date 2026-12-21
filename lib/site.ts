/** One place for the shop's name, address and wording used in metadata, share images and structured data. */

const fromEnv = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

export const SITE = {
  name: "Shop.co",
  tagline: "Fewer, finer things",
  url: (fromEnv || "https://shop-co-ten-sigma.vercel.app").replace(/\/$/, ""),
  title: "Shop.co — Curated clothing, accessories, tech & home",
  description:
    "Shop.co is a small, curated store for clothing, watches, bags, tech and furniture. Fewer, finer things, chosen slowly and kept for years.",
  keywords: [
    "curated online store",
    "clothing",
    "accessories",
    "watches",
    "sunglasses",
    "electronics",
    "laptops",
    "smartphones",
    "furniture",
    "home decor",
    "Shop.co",
  ],
  colors: { linen: "#F3F0EA", ink: "#151413", taupe: "#6B655C", oxblood: "#6E2A22", stone: "#E4DED4" },
} as const;

export const CATEGORY_SEO: Record<string, { title: string; description: string }> = {
  clothes: {
    title: "Clothing — shirts, dresses, tops & shoes",
    description: "Shirts, dresses, tops and shoes for men and women, chosen for fit and fabric. Free shipping on qualifying orders.",
  },
  electronics: {
    title: "Electronics — laptops, phones & tablets",
    description: "Laptops, smartphones, tablets and mobile accessories from Apple, Samsung, Asus and more, compared on price and rating.",
  },
  furniture: {
    title: "Furniture & home — décor and kitchen",
    description: "Furniture, home decoration and kitchen accessories that make a room feel finished.",
  },
  accessories: {
    title: "Accessories — watches, bags, jewellery & sunglasses",
    description: "Watches, bags, jewellery and sunglasses: the finishing touches, from Rolex to everyday pieces.",
  },
};

const SHARE_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "Shop.co — Fewer, finer. Curated clothing, accessories, tech and home." };

type PageMetaInput = { title: string; description: string; path: string; image?: { url: string; alt: string } };

/**
 * Metadata for an indexable page. Next.js replaces (does not merge) a parent's openGraph and twitter
 * objects, so every page gets the full set here.
 */
export const pageMeta = ({ title, description, path, image = SHARE_IMAGE }: PageMetaInput) => {
  const fullTitle = title === SITE.title ? title : `${title} | ${SITE.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website" as const,
      siteName: SITE.name,
      locale: "en_US",
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
};

/** For pages that should stay out of search results (bag, checkout, account). */
export const privatePage = (title: string) => ({ title, robots: { index: false, follow: false } });
