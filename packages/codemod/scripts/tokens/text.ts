import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt } from "../shared.ts";
import { rewriteText } from "./shared.ts";

/**
 * CSS and HTML: every `--sds-*` is a token reference, so rewrite the whole text.
 * Not node by node: the parser splits tokens in non-standard syntax like CSS Modules' `@value`.
 */
const codemod: Codemod<TypesMap> = (root, options) => {
  const text = root.root().text();
  const next = rewriteText(
    text,
    (i) => `${root.filename()}:${lineAt(text, i)}`,
    options.params.unmapped === "value",
  );
  return Promise.resolve(next === text ? null : next);
};

export default codemod;
