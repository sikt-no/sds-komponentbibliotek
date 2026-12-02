import type { Codemod } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import { attrsOf, tagsNamed } from "../jsx.ts";
import { location, warn } from "../shared.ts";
import { renameLogo } from "./shared.ts";

/**
 * JS/TS: renames the package in imports, asset paths and config strings.
 * Warns where SD3's stricter `LogoProps` rejects what SDS ignored: `variant`/`lang` with `productName`.
 */
const codemod: Codemod<TSX> = (root) => {
  const rootNode = root.root();
  const text = rootNode.text();
  const next = renameLogo(text);
  if (next === text) return Promise.resolve(null);

  const logo = rootNode
    .find({
      rule: {
        kind: "import_specifier",
        has: { field: "name", regex: "^Logo$" },
        inside: {
          kind: "import_statement",
          stopBy: "end",
          has: { field: "source", regex: "^.@sikt/sds-logo.$" },
        },
      },
    })
    ?.text()
    .replace(/^.*\bas\s+/, "");
  if (logo)
    for (const tag of tagsNamed(root, logo)) {
      const names = attrsOf(tag).map((a) => a.name);
      const ignored = ["variant", "lang"].filter((n) => names.includes(n));
      if (names.includes("productName") && ignored.length)
        warn(
          location(root, tag),
          `\`${ignored.join("`, `")}\` with \`productName\` is ignored and a type error in SD3, remove it`,
        );
    }

  return Promise.resolve(next);
};

export default codemod;
