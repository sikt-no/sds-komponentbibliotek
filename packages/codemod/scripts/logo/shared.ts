import { removeStylesheets } from "../shared.ts";

/**
 * `@sikt/sds-logo` → `@sikt/sd3-sikt-logo` for imports and asset paths (`Logo.svg`, `Favicon-*`).
 * Same exports and file names. Not `@sikt/sds-logo-foo`.
 * Stylesheet imports are removed: the design system CSS includes the logo styles.
 */
export const renameLogo = (text: string) =>
  removeStylesheets(text, "logo").replace(
    /@sikt\/sds-logo(?![\w-])/g,
    "@sikt/sd3-sikt-logo",
  );
