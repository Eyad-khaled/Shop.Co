import type { Product } from "@/app/interfaces/product";
import { groupOf, salePrice, subLabel } from "@/lib/presentation";

export type SearchHit = {
  id: number;
  title: string;
  brand?: string;
  category: string;
  group?: string;
  price: number;
  salePrice: number;
  rating: number;
  thumbnail: string;
};

export type SearchResult = { query: string; maxPrice?: number; minPrice?: number; hits: SearchHit[] };

const PRICE_UNDER = /\b(?:under|below|less than|cheaper than|max|<)\s*\$?\s*(\d+(?:\.\d+)?)/i;
const PRICE_OVER = /\b(?:over|above|more than|min|>)\s*\$?\s*(\d+(?:\.\d+)?)/i;
const STOP = new Set(["a", "an", "the", "for", "and", "with", "of", "in", "to", "me", "some", "i", "want", "need", "show", "find"]);

/** "watches" also finds "watch", "dresses" finds "dress". */
const variants = (token: string) => {
  const out = new Set([token]);
  // "dresses" → "dress", "watches" → "watch"; but "shoes" → "shoe", never "sho".
  if (/(ss|x|z|ch|sh)es$/.test(token)) out.add(token.slice(0, -2));
  else if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) out.add(token.slice(0, -1));
  return [...out];
};

/** Pulls "under 50" / "over 100" out of the query and returns the words that are left. */
export const parseQuery = (raw: string) => {
  let text = raw.toLowerCase();
  const under = text.match(PRICE_UNDER);
  const over = text.match(PRICE_OVER);
  if (under) text = text.replace(under[0], " ");
  if (over) text = text.replace(over[0], " ");
  const tokens = text
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP.has(t));
  return { tokens, maxPrice: under ? Number(under[1]) : undefined, minPrice: over ? Number(over[1]) : undefined };
};

const scoreProduct = (p: Product, tokens: string[]) => {
  const title = p.title.toLowerCase();
  const brand = (p.brand ?? "").toLowerCase();
  const category = `${p.category} ${subLabel(p.category)} ${groupOf(p.category) ?? ""}`.toLowerCase();
  const tags = (p.tags ?? []).join(" ").toLowerCase();
  const description = p.description.toLowerCase();

  let score = 0;
  for (const token of tokens) {
    let best = 0;
    for (const t of variants(token)) {
      const word = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
      if (title.startsWith(t)) best = Math.max(best, 10);
      else if (word.test(title)) best = Math.max(best, 7);
      if (brand && word.test(brand)) best = Math.max(best, 6);
      if (word.test(category)) best = Math.max(best, 5);
      if (word.test(tags)) best = Math.max(best, 4);
      if (word.test(description)) best = Math.max(best, 1.5);
    }
    if (best === 0) return 0; // every word has to match somewhere
    score += best;
  }
  return score + p.rating / 10;
};

/** Ranks the catalogue for a free-text query. Pure: it only reads the products it is given. */
export const searchCatalog = (
  products: Product[],
  raw: string,
  limit = 12,
  /** Explicit bounds (from the assistant's tool call) win over ones parsed from the text. */
  bounds: { maxPrice?: number; minPrice?: number } = {},
): SearchResult => {
  const parsed = parseQuery(raw);
  const tokens = parsed.tokens;
  const maxPrice = bounds.maxPrice ?? parsed.maxPrice;
  const minPrice = bounds.minPrice ?? parsed.minPrice;
  const inRange = (p: Product) => {
    const price = salePrice(p);
    return (maxPrice === undefined || price <= maxPrice) && (minPrice === undefined || price >= minPrice);
  };
  const ranked = products
    .filter(inRange)
    .map((p) => ({ p, score: tokens.length ? scoreProduct(p, tokens) : p.rating }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return {
    query: raw,
    maxPrice,
    minPrice,
    hits: ranked.map(({ p }) => ({
      id: p.id,
      title: p.title,
      brand: p.brand,
      category: p.category,
      group: groupOf(p.category),
      price: p.price,
      salePrice: salePrice(p),
      rating: p.rating,
      thumbnail: p.thumbnail,
    })),
  };
};
