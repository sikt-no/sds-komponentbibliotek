import type { SgNode, SgRoot } from "codemod:ast-grep";

export const location = (
  root: Pick<SgRoot, "filename">,
  node: Pick<SgNode, "range">,
) => `${root.filename()}:${node.range().start.line + 1}`;

/** 1-based line of a character offset in text. */
export const lineAt = (text: string, index: number) =>
  text.slice(0, index).split("\n").length;

export const warn = (where: string, message: string) => {
  console.warn(`[sd3-codemod] ${where}: ${message}`);
};

/**
 * Removes stylesheet imports of `@sikt/sds-<names>`: CSS `@import`/`@use` of the package or any file in it,
 * HTML `<link>` to a `.css` file in it (not favicons), and JS `import "…/….css"`. `names` is a regex alternation, e.g. `"button|notification"`.
 */
export function removeStylesheets(text: string, names: string): string {
  // The package itself or a path in it, not `@sikt/sds-button-group` for `button`.
  const pkg = String.raw`@sikt\/sds-(?:${names})(?=[/"')])`;
  const line = (pattern: string) =>
    new RegExp(String.raw`^[ \t]*${pattern}[ \t]*\r?\n?`, "gm");
  return text
    .replace(line(String.raw`@(?:import|use)\b[^;\n]*${pkg}[^;\n]*;`), "")
    .replace(line(String.raw`<link\b[^>]*${pkg}\/[^"'>]*\.css\b[^>]*>`), "")
    .replace(line(String.raw`import\s+["']${pkg}\/[^"']*\.css["'];?`), "");
}
