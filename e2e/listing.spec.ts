import { expect, test } from "@playwright/test";
import { expectedIds } from "./catalog";
import { expectIds, isMobile, trackErrors } from "./helpers";

const visible = { visible: true } as const;

test.describe("product listing", () => {
  test("first page shows the first six products of the category", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/all-products/clothes");
    await expectIds(page, (await expectedIds("clothes")).ids);
    expect(errors).toEqual([]);
  });

  for (const group of ["electronics", "furniture", "accessories"] as const) {
    test(`${group} category renders its products`, async ({ page }) => {
      await page.goto(`/all-products/${group}`);
      await expectIds(page, (await expectedIds(group)).ids);
    });
  }

  test("pagination moves to page 2 and keeps the order", async ({ page }) => {
    await page.goto("/all-products/clothes");
    await page.getByRole("button", { name: /page 2/i }).filter(visible).click();
    await expect(page).toHaveURL(/page=2/);
    await expectIds(page, (await expectedIds("clothes", { page: 2 })).ids);
  });

  test("pagination is hidden when everything fits on one page", async ({ page }) => {
    await page.goto("/all-products/clothes?sub=tops");
    const { total } = await expectedIds("clothes", { sub: ["tops"] });
    expect(total).toBeLessThanOrEqual(6);
    await expect(page.getByRole("button", { name: /page 2/i })).toHaveCount(0);
  });

  test("subcategory filter from the UI updates the URL and results", async ({ page }) => {
    await page.goto("/all-products/clothes?page=2");
    if (isMobile(page)) await page.getByTestId("filter-open").filter(visible).click();
    await page.getByTestId("sub-mens-shoes").filter(visible).click();
    await expect(page).toHaveURL(/sub=mens-shoes/);
    await expect(page).toHaveURL(/page=1/);
    await expectIds(page, (await expectedIds("clothes", { sub: ["mens-shoes"] })).ids);
  });

  test("two subcategories combine", async ({ page }) => {
    await page.goto("/all-products/accessories?sub=sunglasses,womens-bags");
    await expectIds(page, (await expectedIds("accessories", { sub: ["sunglasses", "womens-bags"] })).ids);
  });

  test("price range from the URL filters results", async ({ page }) => {
    await page.goto("/all-products/accessories?price=0-50");
    await expectIds(page, (await expectedIds("accessories", { price: [0, 50] })).ids);
  });

  for (const sort of ["price-asc", "price-desc", "rating-desc", "title-asc"]) {
    test(`sort ${sort} orders results`, async ({ page }) => {
      await page.goto(`/all-products/accessories?sort=${sort}`);
      await expectIds(page, (await expectedIds("accessories", { sort })).ids);
    });
  }

  test("sort from the UI updates the URL and results", async ({ page }) => {
    await page.goto("/all-products/accessories?page=2");
    await page.getByTestId("sort").filter(visible).click();
    await page.getByTestId("sort-option-price-asc").filter(visible).click();
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(page).toHaveURL(/page=1/);
    await expectIds(page, (await expectedIds("accessories", { sort: "price-asc" })).ids);
  });

  test("filters, sort and page combine", async ({ page }) => {
    await page.goto("/all-products/accessories?sub=mens-watches,womens-watches&sort=price-desc&page=2");
    await expectIds(
      page,
      (await expectedIds("accessories", { sub: ["mens-watches", "womens-watches"], sort: "price-desc", page: 2 })).ids,
    );
  });

  test("clear filters removes sub and price but keeps the page usable", async ({ page }) => {
    await page.goto("/all-products/clothes?sub=tops&price=0-40");
    if (isMobile(page)) await page.getByTestId("filter-open").filter(visible).click();
    await page.getByTestId("reset-filters").filter(visible).first().click();
    await expect(page).not.toHaveURL(/sub=/);
    await expect(page).not.toHaveURL(/price=/);
    await expectIds(page, (await expectedIds("clothes")).ids);
  });

  test("no results shows the empty state with a reset", async ({ page }) => {
    await page.goto("/all-products/clothes?price=0-1");
    await expectIds(page, []);
    await expect(page.getByTestId("reset-filters").filter(visible).first()).toBeVisible();
  });

  test("unknown category shows the not-found message", async ({ page }) => {
    await page.goto("/all-products/shoes-and-hats");
    await expect(page.getByRole("heading", { name: /category not found/i })).toBeVisible();
  });

  test("a card opens its product page", async ({ page }) => {
    await page.goto("/all-products/accessories");
    const first = (await expectedIds("accessories")).ids[0];
    // Click inside the visible top of the plate: the feature plate can be taller than the viewport.
    await page.getByTestId("product-card").first().click({ position: { x: 40, y: 40 } });
    await expect(page).toHaveURL(new RegExp(`/product/${first}$`));
    await expect(page.getByTestId("product-title")).toBeVisible();
  });
});
