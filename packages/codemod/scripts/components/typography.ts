import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  type Attr,
  attrsOf,
  literal,
  type Node,
  openTag,
  tagsNamed,
  quoteAttr,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

/**
 * `@sikt/sds-core` typography components → `@sikt/sd3-design-system` `src/Typography`:
 * - `Heading1`…`Heading6` and `<Heading level="n">` → `HeadingN`
 * - `Link` → `Link`
 * - `Paragraph` → `Paragraph`, or `Label`/`Span variant="overline"` for those variants. Those keep
 *   SDS' element (`<p>`, or `as`) with `asChild`, so the markup doesn't change.
 */

const FROM = "@sikt/sds-core";
const HEADINGS = ["1", "2", "3", "4", "5", "6"].map((n) => `Heading${n}`);
/** Exports that keep their name in SD3. */
const MOVED = new Set([
  ...HEADINGS,
  "Link",
  "Paragraph",
  "LinkProps",
  "HeadingProps",
]);
/** Exports whose SD3 namesake has a different API. */
/** Exports replaced by something else: their import goes unless an element had to stay. */
const REPLACED = new Set(["Heading", "ScreenReaderOnly"]);
/** Exports without an SD3 equivalent: they stay on `@sikt/sds-core` and every use is flagged. */
const UNMIGRATED = new Set(["Figure", "FigureProps"]);
const CHANGED = new Set([
  "ParagraphProps",
  "LabelProps",
  "BodyProps",
  "OverlineProps",
]);

const HEADING_SIZES: Partial<Record<string, string>> = {
  xxs: "xxs",
  xs: "xs",
  s: "sm",
  m: "md",
  l: "lg",
  xl: "xl",
  xxl: "xxl",
};
/** `default` is SD3's default too, so it's dropped. */
const PARAGRAPH_SIZES: Partial<Record<string, string | null>> = {
  s: "sm",
  default: null,
  l: "lg",
};

interface Import {
  statement: Node;
  keyword: string;
  quote: string;
  moved: string[];
  kept: string[];
}

function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const edits: Edit[] = [];
  const where = (node: Node) => location(root, node);

  // Local names of the SDS exports, e.g. `Link` → `SdsLink` for `Link as SdsLink`.
  const local = new Map<string, string>();
  const imports: Import[] = [];
  for (const statement of rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  })) {
    const named = statement.find({ rule: { kind: "named_imports" } });
    if (!named) continue; // `import "@sikt/sds-core/dist/index.css"` and the like stay.
    const entry: Import = {
      statement,
      keyword: /^import\s+type\b/.test(statement.text())
        ? "import type"
        : "import",
      quote: statement.field("source")?.text()[0] ?? '"',
      moved: [],
      kept: [],
    };
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      local.set(name, spec.field("alias")?.text() ?? name);
      if (MOVED.has(name)) entry.moved.push(spec.text());
      else if (!REPLACED.has(name)) entry.kept.push(spec.text());
      if (name === "ScreenReaderOnlyProps")
        warn(
          where(spec),
          "`ScreenReaderOnlyProps` has no SD3 equivalent, use `HTMLAttributes<HTMLSpanElement>`",
        );
      if (UNMIGRATED.has(name))
        warn(where(spec), `\`${name}\` has no SD3 migration yet`);
      if (CHANGED.has(name))
        warn(
          where(spec),
          `\`${name}\` has a different SD3 API, migrate manually`,
        );
    }
    imports.push(entry);
  }
  if (!local.size) return null;

  const figure = local.get("Figure");
  if (figure)
    for (const tag of tagsNamed(root, figure))
      warn(where(tag), `\`<${figure}>\` has no SD3 migration yet`);

  // SD3 names this file needs but didn't import: `Label`, `Span`, `HeadingN` for `<Heading level>`.
  const taken = new Set(
    rootNode
      .findAll({ rule: { kind: "import_specifier" } })
      .map((s) => (s.field("alias") ?? s.field("name"))?.text()),
  );
  const needed = new Map<string, string>();
  const need = (name: string) => {
    const existing = local.get(name);
    if (existing) return existing;
    if (!needed.has(name))
      needed.set(name, taken.has(name) ? `Sd3${name}` : name);
    return needed.get(name) ?? name;
  };
  // An object, so TypeScript sees the updates from the closures below.
  const state = { keep: new Set<string>(), createElement: false };

  for (const tag of rootNode.findAll({
    rule: {
      any: [
        { kind: "jsx_opening_element" },
        { kind: "jsx_self_closing_element" },
      ],
    },
  })) {
    const name = tag.field("name")?.text();
    const exported = [...local].find(([, l]) => l === name)?.[0];
    if (!name || !exported) continue;
    const selfClosing = tag.is("jsx_self_closing_element");
    const closing = selfClosing
      ? null
      : (tag.parent()?.field("close_tag") ?? null);
    const attrs = attrsOf(tag);
    const byName = new Map(attrs.map((a) => [a.name, a]));
    const value = (key: string) => {
      const a = byName.get(key);
      return a ? literal(a.value) : undefined;
    };
    const rest = (...skip: string[]) =>
      attrs
        .filter((a) => !skip.includes(a.name ?? ""))
        .map((a) => a.node.text());
    const skip = (node: Node, message: string) => {
      warn(where(node), message);
      if (REPLACED.has(exported)) state.keep.add(exported);
    };
    const dynamic = (keys: string[]) =>
      keys
        .map((k) => byName.get(k))
        .find((a): a is Attr => !!a && literal(a.value) === null);

    if (byName.has(null)) {
      skip(
        tag,
        `\`<${name} {...spread}>\` may set SDS props, migrate manually`,
      );
      continue;
    }

    /** Replaces the tags: `<to …>` + `open`, and `close` + `</to>`. */
    const write = (to: string, next: string[], open = "", close = "") => {
      if (selfClosing && !open && !close) {
        edits.push(tag.replace(openTag(to, next, true)));
        return;
      }
      edits.push(
        tag.replace(
          openTag(to, next) + open + (selfClosing ? close + `</${to}>` : ""),
        ),
      );
      if (closing) edits.push(closing.replace(`${close}</${to}>`));
    };

    if (exported === "Heading" || HEADINGS.includes(exported)) {
      const changing = dynamic(["variant", "size"]);
      // `level={expr}` → `<Heading1 asChild>{createElement(`h${expr}`, …)}</Heading1>`
      const levelExpr =
        exported === "Heading" ? dynamic(["level"])?.value : undefined;
      const tagExpr = levelExpr
        ?.children()
        .find((c) => c.isNamed())
        ?.text();
      if (changing) {
        skip(
          changing.node,
          `\`${changing.node.text()}\` is dynamic, migrate manually`,
        );
        continue;
      }
      let to = name;
      if (tagExpr) to = need("Heading1");
      else if (exported === "Heading") {
        const level = value("level");
        if (!level || !/^[1-6]$/.test(level)) {
          skip(tag, "`<Heading>` without a `level` of 1–6, migrate manually");
          continue;
        }
        to = need(`Heading${level}`);
      }
      const size = value("size");
      const sd3Size = size == null ? undefined : HEADING_SIZES[size];
      if (size !== undefined && !sd3Size) {
        skip(tag, `unknown heading size \`${size}\`, migrate manually`);
        continue;
      }
      const element = tagExpr ? "createElement(`h${" + tagExpr + "}`" : "";
      if (element) state.createElement = true;
      write(
        to,
        [
          ...(element ? ["asChild"] : []),
          // SDS defaulted to `editorial`, SD3 to `application`.
          ...(byName.has("variant") ? [] : ['variant="editorial"']),
          ...attrs
            .filter((a) => a.name !== "level")
            .map((a) =>
              a.name === "size" && sd3Size
                ? quoteAttr("size", sd3Size)
                : a.node.text(),
            ),
        ],
        element && (selfClosing ? `{${element})}` : `{${element}, null, <>`),
        element && (selfClosing ? "" : "</>)}"),
      );
      continue;
    }

    if (exported === "Link") {
      const navigation = byName.get("isNavigation");
      if (navigation) {
        skip(
          navigation.node,
          "`isNavigation` has no SD3 equivalent, migrate manually",
        );
        continue;
      }
      const changing = dynamic(["iconVariant"]);
      if (changing) {
        skip(
          changing.node,
          `\`${changing.node.text()}\` is dynamic, migrate manually`,
        );
        continue;
      }
      const icon = byName.get("icon")?.value;
      if (icon && byName.has("asChild")) {
        skip(
          tag,
          "`icon` with `asChild`: put `<Link.Icon>` inside the child element manually",
        );
        continue;
      }
      if (!icon && !byName.has("noIcon") && !byName.has("iconVariant"))
        continue;
      const next = attrs
        .filter((a) => a.name !== "icon" && a.name !== "iconVariant")
        .map((a) =>
          a.name === "noIcon"
            ? a.node.text().replace(/^noIcon/, "hideIcon")
            : a.node.text(),
        );
      const iconChild = icon
        ? `<${name}.Icon>${asChild(icon)}</${name}.Icon>`
        : "";
      if (value("iconVariant") === "left") write(name, next, iconChild);
      else write(name, next, "", iconChild);
      continue;
    }

    // ScreenReaderOnly → <span className="sd3-visually-hidden" data-focusable>
    if (exported === "ScreenReaderOnly") {
      const focusable = byName.get("isFocusable");
      const flag = focusable?.value
        ? focusable.value
            .text()
            .replace(/^\{(.*)\}$/s, "$1")
            .trim()
        : focusable
          ? "true"
          : "false";
      const cls = byName.get("className")?.value;
      const extra = cls ? literal(cls) : "";
      const expr =
        cls
          ?.text()
          .replace(/^\{(.*)\}$/s, "$1")
          .trim() ?? "";
      write("span", [
        extra !== null
          ? quoteAttr("className", `sd3-visually-hidden ${extra}`.trim())
          : `className={\`sd3-visually-hidden \${${/^[\w$.]+$/.test(expr) ? expr : `(${expr})`} ?? ""}\`}`,
        ...(flag === "false"
          ? []
          : flag === "true"
            ? ["data-focusable"]
            : [`data-focusable={${flag} ? "" : undefined}`]),
        ...rest("isFocusable", "className"),
      ]);
      continue;
    }

    // Paragraph
    const changing = dynamic(["variant", "size", "color"]);
    if (changing) {
      skip(
        changing.node,
        `\`${changing.node.text()}\` is dynamic, migrate manually`,
      );
      continue;
    }
    const modifier = byName.get("modifier");
    if (modifier) {
      skip(modifier.node, "`modifier` has no SD3 equivalent, migrate manually");
      continue;
    }
    const color = value("color");
    if (color !== undefined && color !== "primary") {
      skip(
        byName.get("color")?.node ?? tag,
        "`color` has no SD3 equivalent, migrate manually",
      );
      continue;
    }
    const as = byName.get("as");
    const element = as?.value
      ? asChild(as.value).replace(/^\{(.*)\}$/s, "$1")
      : "p";
    if (!/^[\w$.]+$/.test(element)) {
      skip(
        as?.node ?? tag,
        `\`${as?.node.text() ?? ""}\` can't be kept as a child element, migrate manually`,
      );
      continue;
    }
    const variant = value("variant") ?? "body";
    const size = value("size");
    const sd3Size = size == null ? null : PARAGRAPH_SIZES[size];
    if (
      !["body", "label", "overline"].includes(variant) ||
      (size !== undefined && sd3Size === undefined) ||
      (variant !== "body" &&
        size !== undefined &&
        size !== "default" &&
        !(variant === "label" && size === "l"))
    ) {
      skip(tag, "unknown `variant` or `size`, migrate manually");
      continue;
    }
    const to =
      variant === "label"
        ? need("Label")
        : variant === "overline"
          ? need("Span")
          : name;
    // Label and Span render another element than SDS' `<p>`: keep it as the child.
    const wrap = variant !== "body" || element !== "p";
    write(
      to,
      [
        ...(wrap ? ["asChild"] : []),
        ...(variant === "overline" ? ['variant="overline"'] : []),
        ...(sd3Size ? [quoteAttr("size", sd3Size)] : []),
        ...rest("variant", "size", "color", "as"),
      ],
      wrap ? `<${element}>` : "",
      wrap ? `</${element}>` : "",
    );
  }

  // `createElement` for headings with a dynamic level: add it to the `react` import, or import it.
  let reactImport = "";
  if (state.createElement) {
    const react = rootNode.find({
      rule: {
        kind: "named_imports",
        inside: {
          kind: "import_statement",
          has: { field: "source", regex: "^.react.$" },
          stopBy: "end",
        },
      },
    });
    const specs = react?.findAll({ rule: { kind: "import_specifier" } });
    if (!react || !specs?.length)
      reactImport = `import { createElement } from ${imports[0]?.quote ?? '"'}react${imports[0]?.quote ?? '"'};`;
    else if (
      !specs.some((sp) => sp.field("name")?.text() === "createElement")
    ) {
      const last = specs[specs.length - 1];
      const end = last.range().end.index;
      edits.push({
        startPos: end,
        endPos: end,
        insertedText: ", createElement",
      });
    }
  }

  imports.forEach(({ statement, keyword, quote, moved, kept }, i) => {
    const add =
      i === 0 && keyword === "import"
        ? [...needed].map(([n, l]) => (n === l ? n : `${n} as ${l}`))
        : [];
    const keptAll =
      i === 0
        ? [
            ...kept,
            ...[...state.keep].map((n) => {
              const l = local.get(n) ?? n;
              return l === n ? n : `${n} as ${l}`;
            }),
          ]
        : kept;
    const lines = [
      i === 0 && reactImport,
      (moved.length || add.length) &&
        `${keyword} { ${[...moved, ...add].join(", ")} } from ${quote}${TO}${quote};`,
      keptAll.length &&
        `${keyword} { ${keptAll.join(", ")} } from ${quote}${FROM}${quote};`,
    ].filter(Boolean);
    edits.push(statement.replace(lines.join("\n")));
  });

  for (const [name, now] of [
    ["Heading", "`Heading1`…`Heading6`"],
    ["ScreenReaderOnly", '`<span className="sd3-visually-hidden">`'],
  ]) {
    const l = local.get(name);
    if (l && !state.keep.has(name))
      warnOtherUses(root, l, `\`${l}\` is now ${now}, migrate manually`);
  }

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
