import { expect, test } from "@playwright/test";
import { isMobile } from "./helpers";

test.describe("search", () => {
  test("API understands words and a price ceiling", async ({ request }) => {
    const res = await request.get("/api/search?q=sunglasses under 50");
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.maxPrice).toBe(50);
    expect(body.hits.length).toBeGreaterThan(0);
    for (const hit of body.hits) {
      expect(hit.salePrice).toBeLessThanOrEqual(50);
      expect(hit.category).toBe("sunglasses");
    }
  });

  test("plural words do not over-match", async ({ request }) => {
    const body = await (await request.get("/api/search?q=shoes")).json();
    expect(body.hits.length).toBeGreaterThan(0);
    for (const hit of body.hits) expect(hit.title.toLowerCase() + " " + hit.category).toMatch(/shoe|trainer|cleat|slipper|sneaker|heel/);
  });

  test("panel opens, finds a product and opens it with the keyboard", async ({ page }) => {
    await page.goto("/all-products/clothes");
    await page.getByTestId("search-open").click();
    await page.getByTestId("search-input").fill("rolex");
    await expect(page.getByTestId("search-hit").first()).toContainText(/Rolex/i);
    await page.getByTestId("search-input").press("Enter");
    await expect(page).toHaveURL(/\/product\/\d+$/);
    await expect(page.getByTestId("product-title")).toContainText(/Rolex/i);
  });
});

test("Shop opens the shop index away from the home page", async ({ page }) => {
  test.skip(isMobile(page), "desktop nav only; the mobile menu uses the same handler");
  await page.goto("/cart");
  await page.getByRole("button", { name: "Shop", exact: true }).first().click();
  await expect(page).toHaveURL(/\/all-products$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Everything");
});

test.describe("ask", () => {
  test("shows the assistant's reply and opens a recommended product", async ({ page }) => {
    // The browser only talks to our /api/ask; stub it so the test needs no Groq key.
    await page.route("**/api/ask", async (route) => {
      const body = route.request().postDataJSON();
      expect(body.messages.at(-1)).toEqual({ role: "user", content: "a watch under 150" });
      await route.fulfill({
        json: {
          reply: "The Brown Leather Belt Watch is a good everyday pick.",
          products: [{ id: 93, title: "Brown Leather Belt Watch", brand: "Fashion Timepieces", category: "mens-watches", group: "accessories", price: 89.99, salePrice: 84.6, rating: 4.19, thumbnail: "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/thumbnail.webp" }],
        },
      });
    });
    await page.goto("/all-products");
    await page.getByTestId("search-open").click();
    await page.getByTestId("mode-ask").click();
    await page.getByTestId("ask-input").fill("a watch under 150");
    await page.getByTestId("ask-input").press("Enter");
    await expect(page.getByTestId("ask-reply")).toContainText("Brown Leather Belt Watch");
    await page.getByTestId("ask-pick").first().click();
    await expect(page).toHaveURL(/\/product\/93$/);
  });

  test("falls back politely when Ask is not configured", async ({ page }) => {
    await page.route("**/api/ask", (route) => route.fulfill({ status: 503, json: { error: "not_configured" } }));
    await page.goto("/all-products");
    await page.getByTestId("search-open").click();
    await page.getByTestId("mode-ask").click();
    await page.getByTestId("ask-input").fill("anything");
    await page.getByTestId("ask-input").press("Enter");
    await expect(page.getByTestId("ask-reply")).toContainText("Search still works");
    await page.getByRole("button", { name: "Use Search instead" }).click();
    await expect(page.getByTestId("search-input")).toBeVisible();
  });
});
