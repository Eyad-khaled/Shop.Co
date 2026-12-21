import { NextResponse, type NextRequest } from "next/server";
import { getProducts } from "@/app/functions/getProducts";
import { searchCatalog } from "@/lib/search/searchCatalog";

/** GET /api/search?q=sunglasses under 50 — searches the same catalogue the shop pages show. */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 120).trim();
  if (!q) return NextResponse.json({ query: "", hits: [] });
  const groups = await getProducts();
  const products = Object.values(groups).flat();
  return NextResponse.json(searchCatalog(products, q));
}
