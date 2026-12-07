import type { Edit, SgNode, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import { location, warn } from "./shared.ts";

/** Helpers shared by the component codemods. */

/** `async ` when `fn` is an async function, for rebuilding it. */
export const asyncOf = (fn: Node) =>
  /^async\b/.test(fn.text()) ? "async " : "";

/** `expr` as the left side of `expr && <X />`: in parentheses unless it's a plain name or property chain. */
export const condition = (expr: string) =>
  /^[\w$]+(\??\.[\w$]+)*$/.test(expr.trim()) ? expr.trim() : `(${expr.trim()})`;

export type Node = SgNode<TSX>;

export const TO = "@sikt/sd3-design-system";

/**
 * The SD3 import replacing an SDS one: `values` are components, `types` the specifiers moved as they were.
 * Components can't go in an `import type`, so they get their own `import` then.
 */
export function sd3Import(
  keyword: string,
  quote: string,
  values: string[],
  types: string[],
): string {
  const line = (k: string, names: string[]) =>
    names.length
      ? `${k} { ${names.join(", ")} } from ${quote}${TO}${quote};`
      : "";
  if (keyword === "import") return line("import", [...values, ...types]);
  return [line("import", values), line(keyword, types)]
    .filter(Boolean)
    .join("\n");
}

export interface Attr {
  node: Node;
  /** null for `{...spread}` */
  name: string | null;
  value: Node | null;
}

export const attrsOf = (tag: Node): Attr[] =>
  tag.children().flatMap((node): Attr[] => {
    if (node.is("jsx_expression")) return [{ node, name: null, value: null }];
    if (!node.is("jsx_attribute")) return [];
    const named = node.children().filter((c) => c.isNamed());
    return [
      { node, name: named.at(0)?.text() ?? "", value: named.at(1) ?? null },
    ];
  });

/** `"x"` and `{"x"}` → `x`. A bare attribute → `"true"`. Anything else → null. */
export function literal(value: Node | null): string | null {
  if (!value) return "true";
  const inner = value.is("jsx_expression")
    ? value.children().find((c) => c.isNamed())
    : value;
  return inner?.is("string") ? inner.text().slice(1, -1) : null;
}

/** An attribute value as JSX children: `{<X />}` → `<X />`, `{expr}` → `{expr}`, `"x"` → `x`, `"a < b"` → `{"a < b"}` */
export function asChild(value: Node): string {
  if (value.is("string")) {
    const text = value.text().slice(1, -1);
    return /[{}<>]/.test(text) ? `{${value.text()}}` : text;
  }
  const inner = value.is("jsx_expression")
    ? value.children().find((c) => c.isNamed())
    : null;
  return inner?.is("jsx_element") || inner?.is("jsx_self_closing_element")
    ? inner.text()
    : value.text();
}

export const quoteAttr = (name: string, value: string) =>
  value.includes('"')
    ? `${name}={${JSON.stringify(value)}}`
    : `${name}="${value}"`;

export const openTag = (name: string, attrs: string[], selfClosing = false) =>
  `<${[name, ...attrs].join(" ")}${selfClosing ? " />" : ">"}`;

/** Children of a `jsx_element`, between its tags. */
export const childrenOf = (element: Node) =>
  element
    .children()
    .filter(
      (c) =>
        !c.is("jsx_opening_element") &&
        !c.is("jsx_closing_element") &&
        c.isNamed(),
    );

/** Opening and self-closing JSX tags named `name`. */
export const tagsNamed = (root: SgRoot<TSX>, name: string) =>
  root
    .root()
    .findAll({
      rule: {
        any: [
          { kind: "jsx_opening_element" },
          { kind: "jsx_self_closing_element" },
        ],
      },
    })
    .filter((tag) => tag.field("name")?.text() === name);

/** Removes `import "<pkg>/dist/….css"`: SD3 styles come with the design system. */
export function removeStylesheetImports(root: SgRoot<TSX>, pkg: string) {
  const rootNode = root.root();
  const text = rootNode.text();
  return rootNode
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: `^.${pkg}/dist/` },
      },
    })
    .map((statement): Edit => {
      const { start, end } = statement.range();
      const newline = text[end.index] === "\n" ? 1 : 0;
      return {
        startPos: start.index,
        endPos: end.index + newline,
        insertedText: "",
      };
    });
}

/** Whether the file already imports `name` from SD3. */
export const importsFromSd3 = (root: SgRoot<TSX>, name: string) =>
  root
    .root()
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: `^.${TO}.$` },
      },
    })
    .some((statement) =>
      statement
        .findAll({ rule: { kind: "import_specifier" } })
        .some((spec) => spec.field("name")?.text() === name),
    );

/** Warns about `name` used outside imports and JSX tag names, e.g. passed around or in `typeof`. */
export function warnOtherUses(
  root: SgRoot<TSX>,
  name: string,
  message: string,
) {
  for (const ref of root.root().findAll({
    rule: {
      kind: "identifier",
      regex: `^${name}$`,
      not: {
        any: [
          { inside: { kind: "import_statement", stopBy: "end" } },
          { inside: { kind: "jsx_opening_element", field: "name" } },
          { inside: { kind: "jsx_closing_element", field: "name" } },
          { inside: { kind: "jsx_self_closing_element", field: "name" } },
        ],
      },
    },
  })) {
    warn(location(root, ref), message);
  }
}
