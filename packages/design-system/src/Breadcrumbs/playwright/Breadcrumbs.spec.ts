import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { SizeDensity } from "../../../types";

const componentSelector = ".sd3-breadcrumbs";

const sizes: SizeDensity[] = ["standard", "compact"];

const storyUrl = (story: string, args?: Record<string, string>) => {
  const base = `/iframe.html?viewMode=story&id=sd3-breadcrumbs--${story}`;
  const argsParam = args
    ? `&args=${Object.entries(args)
        .map(([k, v]) => `${k}:${v}`)
        .join(";")}`
    : "";
  return `${base}${argsParam}`;
};

test.describe("Breadcrumbs", () => {
  test.describe("a11y", () => {
    sizes.forEach((size) => {
      test(`size=${size} should be accessible`, async ({ page }) => {
        await page.goto(storyUrl("current-as-link", { size }));
        await page.locator(componentSelector).waitFor();
        const results = await new AxeBuilder({ page })
          .include(componentSelector)
          .analyze();
        expect(results.violations).toEqual([]);
      });
    });

    test("with-router-link should be accessible", async ({ page }) => {
      await page.goto(storyUrl("with-router-link"));
      await page.locator(componentSelector).waitFor();
      const results = await new AxeBuilder({ page })
        .include(componentSelector)
        .analyze();
      expect(results.violations).toEqual([]);
    });
  });

  test.describe("visual", () => {
    sizes.forEach((size) => {
      test(`size=${size} screenshot`, async ({ page }) => {
        await page.goto(storyUrl("current-as-link", { size }));
        const component = page.locator(componentSelector);
        await expect(component).toHaveScreenshot();
        const links = page.locator(`${componentSelector} a`);
        await links.nth(Math.floor((await links.count()) / 2)).focus();
        await expect(component).toHaveScreenshot(`focus-visible-${size}.png`);
      });
    });
  });
});
