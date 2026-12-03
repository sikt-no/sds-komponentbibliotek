import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt, removeStylesheets, warn } from "../shared.ts";

/**
 * Removes SDS component stylesheet imports. SD3 styles come with the design system.
 * In markup files (Astro, Vue, Svelte) it also flags component imports, e.g. React islands in Astro,
 * which only the JS/TS steps can rewrite.
 */
const codemod: Codemod<TypesMap> = (root) => {
  const text = root.root().text();
  const next = removeStylesheets(text, "button|notification");
  for (const { index, 1: pkg } of next.matchAll(
    /\bfrom\s+["'](@sikt\/sds-(?:button|notification|core))["']/g,
  ))
    warn(
      `${root.filename()}:${lineAt(next, index)}`,
      `components from \`${pkg}\` are not migrated in this file type, migrate them by hand`,
    );
  return Promise.resolve(next === text ? null : next);
};

export default codemod;
