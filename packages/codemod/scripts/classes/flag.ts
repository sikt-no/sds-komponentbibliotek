import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt, warn } from "../shared.ts";

/** `sds-*` class names. Skips `--sds-*` tokens, `@sikt/sds-*` package paths and `@sikt/sds-icons` classes (`sds-icon*`). */
export const sdsClasses = (text: string) =>
  [...text.matchAll(/(?<![\w/@-])sds-(?!icon)[a-z0-9_-]+/g)].map((m) => ({
    name: m[0],
    index: m.index,
  }));

/** Flags `sds-*` class names. Never writes: SDS components have no 1:1 SD3 replacement. */
const codemod: Codemod<TypesMap> = (root) => {
  const text = root.root().text();
  for (const { name, index } of sdsClasses(text))
    warn(
      `${root.filename()}:${lineAt(text, index)}`,
      `\`${name}\` is an SDS class name, migrate manually`,
    );
  return Promise.resolve(null);
};

export default codemod;
