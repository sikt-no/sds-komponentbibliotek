import { readFileSync } from "fs";
import { type Edit, parse, type SgNode, type SgRoot } from "codemod:ast-grep";
import { hasMapped, negate, type Piece } from "./map.ts";

/** Finding the class strings of a JSX element, shared by `migrate.ts` and `helpers.ts`. */

/** A piece of class text and how to write it back into its node. */
export interface Target extends Piece {
  node: SgNode;
  wrap: (text: string) => string;
  /** The call argument or object property holding it: removed with its comma when it ends up empty. */
  removable?: SgNode | null;
}

export const quoted = (node: SgNode): Target => {
  const raw = node.text();
  return { node, text: raw.slice(1, -1), wrap: (t) => raw[0] + t + raw[0] };
};

/** A template literal: one piece without `${…}`, else one piece per literal fragment. */
function templatePieces(template: SgNode): Target[] {
  const parts = template.children().filter((c) => c.isNamed());
  if (parts.every((c) => c.kind() === "string_fragment"))
    return [
      {
        node: template,
        text: template.text().slice(1, -1),
        wrap: (t) => `\`${t}\``,
      },
    ];
  return parts
    .filter((c) => c.kind() === "string_fragment")
    .map((node) => ({
      node,
      text: node.text(),
      wrap: (t) => t,
      open: {
        start: node.prev()?.kind() === "template_substitution",
        end: node.next()?.kind() === "template_substitution",
      },
    }));
}

/**
 * Pieces of a JSX class value with the conditions they apply under, or `unsupported` when a
 * migrated class is set in a way this can't follow (`||`, a prop, a function), so the element
 * is left alone and flagged.
 */
export function jsxPieces(value: SgNode): Target[] | "unsupported" {
  if (value.kind() === "string") return [quoted(value)];
  const inner = value.children().find((c) => c.isNamed());
  return inner ? expressionPieces(inner, [], null, true) : [];
}

/**
 * Pieces of a class expression:
 * - a string or template
 * - `cond && <expr>`, `cond ? <expr> : <expr>` (the conditions go into `cond`)
 * - a call like `clsx(<expr>, …)`, including objects `{ "sds-…": cond }`
 * - `useMemo(() => <expr>, […])`
 * - an identifier declared once in the file as `const name = <expr>` (`resolve`, one level deep)
 * `removable` is the call argument holding the expression, removed when its classes all go.
 */
export function expressionPieces(
  expr: SgNode,
  cond: string[],
  removable: SgNode | null,
  resolve: boolean,
): Target[] | "unsupported" {
  const kind = expr.kind();
  const named = expr.children().filter((c) => c.isNamed());
  const withCond = (targets: Target[]) =>
    targets.map((t) => ({ ...t, cond, removable: t.removable ?? removable }));

  if (kind === "string") return withCond([quoted(expr)]);
  if (kind === "template_string") return withCond(templatePieces(expr));
  if (kind === "parenthesized_expression" && named[0])
    return expressionPieces(named[0], cond, removable, resolve);
  if (kind === "identifier" && resolve) {
    const value = constValue(expr);
    if (value) return expressionPieces(value, cond, removable, false);
  }
  if (kind === "binary_expression" && expr.field("operator")?.text() === "&&") {
    const left = expr.field("left");
    const right = expr.field("right");
    if (!left || !right || hasMapped(left.text())) return "unsupported";
    return expressionPieces(right, [...cond, left.text()], removable, resolve);
  }
  if (kind === "ternary_expression") {
    const test = expr.field("condition");
    const yes = expr.field("consequence");
    const no = expr.field("alternative");
    if (!test || !yes || !no || hasMapped(test.text())) return "unsupported";
    const a = expressionPieces(yes, [...cond, test.text()], null, resolve);
    const b = expressionPieces(
      no,
      [...cond, negate(test.text())],
      null,
      resolve,
    );
    return a === "unsupported" || b === "unsupported"
      ? "unsupported"
      : [...a, ...b];
  }
  if (kind === "call_expression" || kind === "object") {
    const items =
      kind === "object"
        ? named
        : (expr
            .field("arguments")
            ?.children()
            .filter((c) => c.isNamed()) ?? []);
    // useMemo(() => clsx(…), […]): the classes are what the function returns.
    if (/^(React\.)?useMemo$/.test(expr.field("function")?.text() ?? "")) {
      const returned = items[0] ? returnExpression(items[0]) : null;
      return returned
        ? expressionPieces(returned, cond, null, resolve)
        : hasMapped(expr.text())
          ? "unsupported"
          : [];
    }
    const targets: Target[] = [];
    for (const item of items) {
      let pieces: Target[] | "unsupported";
      if (item.kind() === "pair") {
        // clsx({ "sds-typography-link--no-icon": noIcon })
        const key = item.field("key");
        const value = item.field("value");
        pieces =
          key?.kind() === "string" && value && !hasMapped(value.text())
            ? [
                {
                  ...quoted(key),
                  cond: [...cond, value.text()],
                  removable: item,
                },
              ]
            : hasMapped(item.text())
              ? "unsupported"
              : [];
      } else pieces = expressionPieces(item, cond, item, resolve);
      if (pieces === "unsupported") return "unsupported";
      targets.push(...pieces);
    }
    return targets;
  }
  return hasMapped(expr.text()) ? "unsupported" : [];
}

/**
 * The value of `const name = …` when it's the file's only declaration of `name`. Anything that
 * could change (`let`, a parameter, a prop, two declarations) returns null, so it stays flagged.
 */
function constValue(identifier: SgNode): SgNode | null {
  const name = identifier.text();
  const declarations = identifier
    .getRoot()
    .root()
    .findAll({
      rule: {
        kind: "variable_declarator",
        has: { field: "name", regex: `^${name}$` },
      },
    });
  const [declarator] = declarations;
  if (declarations.length !== 1) return null;
  const declaration = declarator.parent();
  if (!declaration?.text().startsWith("const ")) return null;
  // Only when the element is inside the block that declares it, not another component's prop.
  const scope = declaration.parent()?.range();
  const at = identifier.range().start.index;
  if (!scope || at < scope.start.index || at > scope.end.index) return null;
  return declarator.field("value");
}

/** What a function returns: an arrow's expression body, or the one `return` of its block. */
export function returnExpression(fn: SgNode): SgNode | null {
  if (
    !["arrow_function", "function_expression", "function_declaration"].includes(
      fn.kind() as string,
    )
  )
    return null;
  const body = fn.field("body");
  if (!body) return null;
  if (body.kind() !== "statement_block") return body;
  const returns = body
    .children()
    .filter((c) => c.kind() === "return_statement");
  if (returns.length !== 1) return null;
  return returns[0].children().find((c) => c.isNamed()) ?? null;
}

/**
 * Class helpers: functions declared once in a file, `const name = (…) => …`,
 * `const name = function (…) {…}` or `function name(…) {…}`.
 */
export function helpers(root: SgNode): { name: string; fn: SgNode }[] {
  const found = root
    .findAll({
      rule: {
        any: [
          {
            kind: "variable_declarator",
            has: {
              field: "value",
              any: [
                { kind: "arrow_function" },
                { kind: "function_expression" },
              ],
            },
          },
          { kind: "function_declaration" },
        ],
      },
    })
    .flatMap((node) => {
      const name = node.field("name")?.text();
      const fn =
        node.kind() === "function_declaration" ? node : node.field("value");
      return name && fn ? [{ name, fn }] : [];
    });
  return found.filter(
    (h) => found.filter((o) => o.name === h.name).length === 1,
  );
}

/**
 * The helper called as `name(…)` in `root`'s file: declared there, or imported from a relative
 * path (`./MenuLink`, read from disk). Packages and re-exports aren't followed.
 */
export function findHelper(root: SgRoot, name: string): SgNode | null {
  const local = helpers(root.root()).find((h) => h.name === name);
  if (local) return local.fn;

  // `field()` is typed non-null, but is null when the node has no such field (no alias).
  const field = (node: SgNode | undefined, name: string) =>
    node ? (node.field(name as never) as SgNode | null) : null;
  const spec = root
    .root()
    .findAll({ rule: { kind: "import_specifier" } })
    .find((s) => (field(s, "alias") ?? field(s, "name"))?.text() === name);
  const statement = spec
    ?.ancestors()
    .find((a) => a.kind() === "import_statement");
  const source = field(statement, "source")?.text().slice(1, -1);
  const imported = field(spec, "name")?.text();
  if (!source?.startsWith(".") || !imported) return null;

  const dir = root.filename().slice(0, root.filename().lastIndexOf("/"));
  const base = `${dir}/${source}`;
  for (const path of [
    base,
    ...[".ts", ".tsx", ".js", ".jsx"].flatMap((ext) => [
      base + ext,
      `${base}/index${ext}`,
    ]),
  ]) {
    let src: string;
    try {
      src = readFileSync(path, "utf8");
    } catch {
      continue;
    }
    return (
      helpers(parse("tsx", src).root()).find((h) => h.name === imported)?.fn ??
      null
    );
  }
  return null;
}

/** Names of the attributes an element already has. */
export const existingAttrs = (attr: SgNode) =>
  new Set(
    attr
      .parent()
      ?.children()
      .map((c) =>
        c
          .children()
          .find((n) => n.isNamed())
          ?.text(),
      ) ?? [],
  );

/**
 * Removes a call argument or object property and the comma after it, or before it when it's the
 * last one. An object left empty goes as a whole: `clsx("a", { "b": x })` → `clsx("a")`.
 */
export function removeArg(arg: SgNode): Edit {
  const parent = arg.parent();
  const siblings = parent?.children().filter((c) => c.isNamed()) ?? [];
  if (parent?.kind() === "object" && siblings.length === 1)
    return removeArg(parent);
  const i = siblings.findIndex((c) => c.id() === arg.id());
  const next = siblings.at(i + 1);
  const prev = i > 0 ? siblings.at(i - 1) : undefined;
  if (next)
    return {
      startPos: arg.range().start.index,
      endPos: next.range().start.index,
      insertedText: "",
    };
  if (prev)
    return {
      startPos: prev.range().end.index,
      endPos: arg.range().end.index,
      insertedText: "",
    };
  // The only argument: `clsx()` is an empty class name too.
  return arg.replace("");
}
