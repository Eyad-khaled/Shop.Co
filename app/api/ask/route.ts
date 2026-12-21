import { NextResponse, type NextRequest } from "next/server";
import { getProducts } from "@/app/functions/getProducts";
import { AskError, askShop, resolveProvider, type ChatTurn } from "@/lib/ask/askShop";

const MAX_TURNS = 6;
const MAX_CHARS = 400;

// Small in-memory limiter so one visitor can't spend the whole free quota.
// Per server instance only; good enough for a demo store.
const WINDOW_MS = 60_000;
const PER_WINDOW = 5;
const recent = new Map<string, number[]>();
const allow = (ip: string) => {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= PER_WINDOW) return false;
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return true;
};

const isTurn = (t: unknown): t is ChatTurn =>
  typeof t === "object" && t !== null &&
  ((t as ChatTurn).role === "user" || (t as ChatTurn).role === "assistant") &&
  typeof (t as ChatTurn).content === "string";

/** POST /api/ask { messages: [{ role, content }] } → { reply, products } */
export async function POST(request: NextRequest) {
  if (!resolveProvider()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allow(ip)) {
    return NextResponse.json({ error: "rate_limited", retryAfter: 60 }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const raw = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(raw) || !raw.every(isTurn)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const history = raw.slice(-MAX_TURNS).map((t) => ({ role: t.role, content: t.content.slice(0, MAX_CHARS) }));
  if (history.at(-1)?.role !== "user" || !history.at(-1)?.content.trim()) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  try {
    const groups = await getProducts();
    const result = await askShop(history, Object.values(groups).flat());
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AskError && err.kind === "rate_limited") {
      return NextResponse.json({ error: "rate_limited", retryAfter: err.retryAfter }, { status: 429 });
    }
    if (err instanceof AskError && err.kind === "bad_key") {
      console.error("[api/ask]", err.message);
      return NextResponse.json({ error: "bad_key" }, { status: 503 });
    }
    if (err instanceof AskError && err.kind === "not_configured") {
      return NextResponse.json({ error: "not_configured" }, { status: 503 });
    }
    console.error("[api/ask]", err);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
