import type { Edit, SgRoot } from "codemod:ast-grep";
import values from "../../src/token-values.ts";
import map from "../../src/tokens.ts";
import { lineAt, warn } from "../shared.ts";

export { map, values };

/** Leaf nodes worth rewriting contain a token or the package name. */
export const PATTERN = "--sds-|@sikt/sds-tokens";

/** "color.text.primary" → "color-text-primary" */
export const toCssName = (sd3Path: string) => sd3Path.replaceAll(".", "-");

/** `var(--sds-x)` or `var(--sds-x, fallback)`, fallback with at most one level of nested parentheses. */
const VAR = String.raw`var\(\s*--sds-([a-z0-9-]+)\s*(?:,(?:[^()]|\([^()]*\))*)?\)`;
const TOKEN = String.raw`--sds-([a-z0-9-]+)`;
const PKG = String.raw`@sikt\/sds-tokens(\/[\w./-]*)?`;

/**
 * Rewrite `--sds-*` tokens and `@sikt/sds-tokens` paths in a chunk of text.
 * `where` turns a match offset in `text` into a `file:line` for warnings.
 * `inline` (`--param unmapped=value`) replaces `var()` of tokens without an SD3 equivalent by their SDS value.
 * One pass, so every offset refers to the original text.
 */
export function rewriteText(
  text: string,
  where: (index: number) => string,
  inline = false,
): string {
  const token = (match: string, name: string, index: number) => {
    const to = map[name];
    if (to) return `--sd3-${toCssName(to)}`;
    if (to === null)
      warn(where(index), `${match} has no SD3 equivalent, migrate manually`);
    // undefined: not a token (e.g. a component's own --sds-* property), leave it
    return match;
  };

  const pkg = (match: string, subpath = "", index: number) => {
    if (/tablet|desktop|color\.dark/.test(subpath)) {
      warn(
        where(index),
        `${match} has no SD3 equivalent, SD3 tokens are not split by breakpoint or scheme`,
      );
      return match;
    }
    return `@sikt/sd3-design-tokens${subpath.replace(/\/tokens\./, "/index.")}`;
  };

  const inlined = (match: string, name: string, index: number) => {
    const value = map[name] === null ? values[name]?.css : undefined;
    if (value === undefined)
      // Mapped, or no single SDS value: rewrite the tokens inside as usual.
      return match.replace(new RegExp(TOKEN, "g"), (m, n: string, i: number) =>
        token(m, n, index + i),
      );
    warn(
      where(index),
      `--sds-${name} has no SD3 equivalent, inlined its SDS value ${value}`,
    );
    return value;
  };

  const pattern = new RegExp(
    [...(inline ? [VAR] : []), TOKEN, PKG].join("|"),
    "g",
  );
  return text.replace(pattern, (match, ...groups: unknown[]) => {
    const index = groups.at(-2) as number;
    const [varName, name, subpath] = (
      inline ? groups : [undefined, ...groups]
    ) as (string | undefined)[];
    if (varName !== undefined) return inlined(match, varName, index);
    if (name !== undefined) return token(match, name, index);
    return pkg(match, subpath, index);
  });
}

/** Rewrite every leaf node (property name, value, string, attribute value, raw text) that contains a token. */
export function leafEdits(root: SgRoot, inline = false): Edit[] {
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
        inline,
      );
      return next === text ? [] : [node.replace(next)];
    });
}
