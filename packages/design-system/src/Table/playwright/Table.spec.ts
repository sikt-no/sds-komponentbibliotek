import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const componentSelector = ".sd3-table";

const stories = [
  "default",
  "caption-under-table",
  "caption-hidden",
  "row-headings",
  "key-value",
  "sortable",
  "checkbox-column",
  "secondary-cell-text",
  "numeric-columns",
] as const;

test.describe("Table", () => {
  test.describe("a11y", () => {
    stories.forEach((story) => {
      test(`story=${story} should be accessible`, async ({ page }) => {
        await page.goto(`/iframe.html?viewMode=story&id=sd3-table--${story}`);
        await page.locator(componentSelector).waitFor();

        const results = await new AxeBuilder({ page })
          .include(componentSelector)
          .analyze();

        expect(results.violations).toEqual([]);
      });
    });
  });

  test.describe("visual", () => {
    stories.forEach((story) => {
      test(`story=${story} screenshot`, async ({ page }) => {
        await page.goto(`/iframe.html?viewMode=story&id=sd3-table--${story}`);
        await page.locator(componentSelector).waitFor();

        await expect(page.locator(componentSelector)).toHaveScreenshot();
      });
    });
  });
});
