import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt, removeStylesheets, warn } from "../shared.ts";

/**
 * Placeholder: removes `@sikt/sds-icons` stylesheet imports and flags every other use.
 * ponytail: warn-only until SD3 has an icon package to migrate to.
 */
const codemod: Codemod<TypesMap> = (root) => {
  const text = root.root().text();
  const next = removeStylesheets(text, "icons");
  for (const { index } of next.matchAll(/@sikt\/sds-icons\b/g))
    warn(
      `${root.filename()}:${lineAt(next, index)}`,
      "`@sikt/sds-icons` is still in use, no SD3 migration yet",
    );
  return Promise.resolve(next === text ? null : next);
};

export default codemod;
