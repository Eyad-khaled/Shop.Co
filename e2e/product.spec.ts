import { expect, test } from "@playwright/test";
import { allProducts } from "./catalog";
import { trackErrors } from "./helpers";

const cartInStorage = (page: import("@playwright/test").Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("cart") || "[]") as { product: { id: number }; quantity: number }[]);

test.describe("product page", () => {
  test("shows the product's title", async ({ page }) => {
    const errors = trackErrors(page);
    const product = (await allProducts()).find((p) => p.id === 173)!;
    await page.goto("/product/173");
    await expect(page.getByTestId("product-title")).toHaveText(product.title);
    expect(errors).toEqual([]);
  });

  test("quantity goes up and down and never below 1", async ({ page }) => {
    await page.goto("/product/173");
    const value = page.getByTestId("qty-value");
    await expect(value).toHaveText("1");
    await page.getByTestId("qty-dec").click();
    await expect(value).toHaveText("1");
    await page.getByTestId("qty-inc").click();
    await page.getByTestId("qty-inc").click();
    await expect(value).toHaveText("3");
    await page.getByTestId("qty-dec").click();
    await expect(value).toHaveText("2");
  });

  test("add to cart stores the quantity, updates the nav and resets quantity", async ({ page }) => {
    await page.goto("/product/173");
    await expect(page.getByTestId("cart-count")).toHaveText("0");
    await page.getByTestId("qty-inc").click();
    await page.getByTestId("qty-inc").click();
    await page.getByTestId("add-to-cart").click();
    await expect(page.getByTestId("cart-count")).toHaveText("3");
    await expect(page.getByTestId("qty-value")).toHaveText("1");
    expect(await cartInStorage(page)).toEqual([expect.objectContaining({ product: expect.objectContaining({ id: 173 }), quantity: 3 })]);
  });

  test("adding the same product again merges quantities", async ({ page }) => {
    await page.goto("/product/173");
    await page.getByTestId("add-to-cart").click();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
    await page.getByTestId("add-to-cart").click();
    await expect(page.getByTestId("cart-count")).toHaveText("2");
    const cart = await cartInStorage(page);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(2);
  });

  test("cart survives a reload", async ({ page }) => {
    await page.goto("/product/173");
    await page.getByTestId("add-to-cart").click();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
    await page.reload();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
  });
});
