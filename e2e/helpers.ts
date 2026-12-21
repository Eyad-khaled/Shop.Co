import { expect, type Page } from "@playwright/test";

/** Product ids of the cards shown in the listing grid, in order. */
export const shownIds = async (page: Page) => {
  const hrefs = await page.getByTestId("product-card").evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
  return hrefs.map((h) => Number(h.split("/").pop()));
};

export const expectIds = async (page: Page, ids: number[]) => {
  await expect.poll(() => shownIds(page)).toEqual(ids);
};

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1280) < 1024;

/** Collects uncaught page errors so a test can assert none happened. */
export const trackErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
};
