import { expect, test } from "@playwright/test";

const introState = (page: import("@playwright/test").Page) =>
  page.evaluate(() => ({
    intro: document.documentElement.dataset.intro ?? null,
    shutter: getComputedStyle(document.querySelector("[data-shutter]")!).display,
  }));

test.describe("home intro", () => {
  test("plays the shutter when landing on the home page, including after a refresh", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(await introState(page)).toEqual({ intro: "play", shutter: "block" });
    // The shutter opens and gets out of the way.
    await expect.poll(() => introState(page), { timeout: 10_000 }).toEqual({ intro: null, shutter: "none" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Fewer,\s*finer\./);

    await page.reload({ waitUntil: "domcontentloaded" });
    expect(await introState(page)).toEqual({ intro: "play", shutter: "block" });
  });

  test("skips the shutter when coming back to home from another page", async ({ page }) => {
    await page.goto("/cart");
    await page.getByRole("link", { name: "Shop.co home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("[data-hero-title]")).toBeVisible();
    expect(await introState(page)).toEqual({ intro: null, shutter: "none" });
  });

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });
    test("never shows the shutter", async ({ page }) => {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      expect(await introState(page)).toEqual({ intro: null, shutter: "none" });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  });
});

test("the server-rendered first frame is the animation's starting pose", async ({ page }) => {
  // App scripts never arrive, so only the inline <head> script runs: this is what shows before hydration.
  await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
  const pose = (selector: string) =>
    page.locator(selector).first().evaluate((el) => {
      const c = getComputedStyle(el);
      return c.visibility === "hidden" || Number(c.opacity) === 0 || c.clipPath.startsWith("inset(100%") ? "start" : "shown";
    });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  expect(await introState(page)).toEqual({ intro: "play", shutter: "block" });
  expect(await pose("[data-hero-fade]")).toBe("start");
  expect(await pose("[data-hero-photo]")).toBe("start");
  await page.goto("/all-products/clothes", { waitUntil: "domcontentloaded" });
  expect(await pose("[data-plate-frame]")).toBe("start");
  expect(await pose("[data-split-reveal]")).toBe("start");
});
