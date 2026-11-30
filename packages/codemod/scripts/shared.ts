import type { Edit, SgNode, SgRoot } from "codemod:ast-grep";
import map from "../src/sds-to-sd3.ts";

export { map };

/** Leaf nodes worth rewriting contain a token or the package name. */
export const PATTERN = "--sds-|@sikt/sds-tokens";

/** "color.text.primary" → "color-text-primary" */
export const toCssName = (sd3Path: string) => sd3Path.replaceAll(".", "-");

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
 * Rewrite `--sds-*` tokens and `@sikt/sds-tokens` paths in a chunk of text.
 * `where` turns a match offset into a `file:line` for warnings.
 */
export function rewriteText(
  text: string,
  where: (index: number) => string,
): string {
  return text
    .replace(/--sds-([a-z0-9-]+)/g, (match, name: string, index: number) => {
      const to = map[name];
      if (to) return `--sd3-${toCssName(to)}`;
      if (to === null)
        warn(where(index), `${match} has no SD3 equivalent, migrate manually`);
      // undefined: not a token (e.g. a component's own --sds-* property), leave it
      return match;
    })
    .replace(
      /@sikt\/sds-tokens(\/[\w./-]*)?/g,
      (match, subpath: string | undefined, index: number) => {
        subpath ??= "";
        if (/tablet|desktop|color\.dark/.test(subpath)) {
          warn(
            where(index),
            `${match} has no SD3 equivalent, SD3 tokens are not split by breakpoint or scheme`,
          );
          return match;
        }
        return `@sikt/sd3-design-tokens${subpath.replace(/\/tokens\./, "/index.")}`;
      },
    );
}

/** Rewrite every leaf node (property name, value, string, attribute value, raw text) that contains a token. */
export function leafEdits(root: SgRoot): Edit[] {
  return root
    .root()
    .findAll({ rule: { regex: PATTERN } })
    .filter((node) => node.children().length === 0)
    .flatMap((node) => {
      const text = node.text();
      const line = node.range().start.line;
      const next = rewriteText(
        text,
        (i) => `${root.filename()}:${line + lineAt(text, i)}`,
      );
      return next === text ? [] : [node.replace(next)];
    });
}
