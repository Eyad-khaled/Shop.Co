import { expect, test, type Page } from "@playwright/test";
import { allProducts } from "./catalog";

const add = async (page: Page, id: number, times = 0) => {
  await page.goto(`/product/${id}`);
  await expect(page.getByTestId("product-title")).toBeVisible();
  const before = Number(await page.getByTestId("cart-count").textContent());
  for (let i = 0; i < times; i++) await page.getByTestId("qty-inc").click();
  await page.getByTestId("add-to-cart").click();
  await expect(page.getByTestId("cart-count")).toHaveText(String(before + times + 1));
};

/** Mirrors CartItems.tsx: subtotal + shipping (10 when subtotal > 100) − discount. */
const expectedTotal = async (lines: { id: number; qty: number }[]) => {
  const all = await allProducts();
  let subtotal = 0;
  let discount = 0;
  for (const { id, qty } of lines) {
    const p = all.find((x) => x.id === id)!;
    subtotal += p.price * qty;
    discount += p.price * (p.discountPercentage / 100) * qty;
  }
  const shipping = subtotal > 100 ? 10 : 0;
  return `$${(subtotal + shipping - discount).toFixed(2)}`;
};

test.describe("cart", () => {
  test("lists added products with quantities and the right total", async ({ page }) => {
    await add(page, 173, 1);
    await add(page, 154);
    await page.goto("/cart");
    await expect(page.getByTestId("cart-item")).toHaveCount(2);
    const row = page.locator('[data-testid="cart-item"][data-product-id="173"]');
    await expect(row.getByTestId("cart-qty")).toHaveText("2");
    await expect(page.getByTestId("cart-total")).toHaveText(await expectedTotal([{ id: 173, qty: 2 }, { id: 154, qty: 1 }]));
  });

  test("increase, decrease (min 1) and remove", async ({ page }) => {
    await add(page, 173);
    await add(page, 154);
    await page.goto("/cart");
    const row = page.locator('[data-testid="cart-item"][data-product-id="173"]');
    await row.getByTestId("cart-inc").click();
    await expect(row.getByTestId("cart-qty")).toHaveText("2");
    await expect(page.getByTestId("cart-count")).toHaveText("3");
    await row.getByTestId("cart-dec").click();
    await expect(row.getByTestId("cart-qty")).toHaveText("1");
    await row.getByTestId("cart-dec").click();
    await expect(row.getByTestId("cart-qty")).toHaveText("1");
    await row.getByTestId("cart-remove").click();
    await expect(page.getByTestId("cart-item")).toHaveCount(1);
    await expect(page.getByTestId("cart-count")).toHaveText("1");
    await expect(page.getByTestId("cart-total")).toHaveText(await expectedTotal([{ id: 154, qty: 1 }]));
    await page.reload();
    await expect(page.getByTestId("cart-item")).toHaveCount(1);
  });
});
