import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

const routes = [
  "/",
  "/all-products",
  "/all-products/clothes",
  "/all-products/electronics",
  "/all-products/furniture",
  "/all-products/accessories",
  "/product/1",
  "/product/95",
  "/cart",
  "/checkout",
  "/auth/login",
  "/auth/sign-up",
  "/auth/forgot-password",
];

for (const route of routes) {
  test(`${route} loads without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    const res = await page.goto(route);
    expect(res?.status()).toBeLessThan(400);
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
}

test("no horizontal overflow on listing and product pages", async ({ page }) => {
  for (const route of ["/all-products/clothes", "/product/173", "/cart"]) {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, route).toBeLessThanOrEqual(1);
  }
});
