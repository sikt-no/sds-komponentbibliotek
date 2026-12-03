import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  condition,
  literal,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  sd3Import,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-card";

/** SDS props that become SD3 children. */
const MOVED = new Set([
  "image",
  "overlineText",
  "headingLevel",
  "headingText",
  "leadText",
  "callToAction",
]);

/**
 * SDS `Card` rendered its image, texts and call to action from props, SD3 `Card` takes them as children,
 * with the SD3 typography for the SDS classes:
 * `<Card><Card.Image /><Card.Content><Span variant="overline" /><Heading3 variant="editorial" size="xs" />
 * <Paragraph size="xl" />{children}{callToAction}</Card.Content></Card>`.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  const sd3 = new Map(
    rootNode
      .findAll({
        rule: {
          kind: "import_statement",
          has: { field: "source", regex: `^.${TO}.$` },
        },
      })
      .flatMap((s) => s.findAll({ rule: { kind: "import_specifier" } }))
      .map((s) => [
        s.field("name")?.text() ?? "",
        (s.field("alias") ?? s.field("name"))?.text() ?? "",
      ]),
  );
  let from: string | null = null;
  const sds = rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  });
  for (const statement of sds)
    for (const spec of statement.findAll({
      rule: { kind: "import_specifier" },
    }))
      if (spec.field("name")?.text() === "Card")
        from = (spec.field("alias") ?? spec.field("name"))?.text() ?? null;
  const localOf = (name: string) =>
    sd3.get(name) ??
    (name !== from &&
    rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } })
      ? `Sd3${name}`
      : name);
  const used = new Set<string>();
  const need = (name: string) => {
    used.add(name);
    return localOf(name);
  };

  if (from)
    for (const tag of tagsNamed(root, from)) {
      const card = need("Card");
      const selfClosing = tag.is("jsx_self_closing_element");
      const element = selfClosing ? tag : (tag.parent() ?? tag);
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      const value = (key: string) => byName.get(key)?.value ?? null;
      if (byName.has(null))
        warn(
          where(tag),
          `\`<${from} {...spread}>\` may set \`headingText\`, \`image\` or other SDS props, migrate manually`,
        );

      const level = value("headingLevel");
      const levelText = level ? literal(level) : "h3";
      if (levelText === null)
        warn(
          where(tag),
          "dynamic `headingLevel`, used `Heading3`. Migrate manually",
        );
      const heading = need(
        `Heading${/^h[1-6]$/.test(levelText ?? "") ? (levelText ?? "h3").slice(1) : "3"}`,
      );
      /** A text prop as a component, rendered only when set if it's an expression. */
      const part = (key: string, open: string, close: string) => {
        const v = value(key);
        if (!v) return "";
        const content = asChild(v);
        const inner = `${open}${content}${close}`;
        return v.is("string") || !content.startsWith("{")
          ? inner
          : `{${condition(content.slice(1, -1))} && ${inner}}`;
      };
      const overline = value("overlineText")
        ? part(
            "overlineText",
            `<${need("Span")} variant="overline">`,
            `</${localOf("Span")}>`,
          )
        : "";
      const lead = value("leadText")
        ? part(
            "leadText",
            `<${need("Paragraph")} size="xl">`,
            `</${localOf("Paragraph")}>`,
          )
        : "";
      const headingText = value("headingText");
      const title = headingText
        ? `<${heading} variant="editorial" size="xs">${asChild(headingText)}</${heading}>`
        : "";
      const image = value("image");
      const cta = value("callToAction");
      const closeTag = selfClosing ? null : element.field("close_tag");
      const children =
        selfClosing || !closeTag
          ? ""
          : text
              .slice(tag.range().end.index, closeTag.range().start.index)
              .trim();

      const content = [
        overline,
        title,
        lead,
        children,
        cta ? asChild(cta) : "",
      ].join("");
      const body = [
        image && `<${card}.Image>${asChild(image)}</${card}.Image>`,
        `<${card}.Content>${content}</${card}.Content>`,
      ].join("");
      const next = attrs
        .filter((a) => !MOVED.has(a.name ?? ""))
        .map((a) => a.node.text());
      edits.push(element.replace(`${openTag(card, next)}${body}</${card}>`));
    }

  // Imports.
  sds.forEach((statement, i) => {
    const named = statement.find({ rule: { kind: "named_imports" } });
    if (!named) {
      warn(
        where(statement),
        `default or namespace import of ${FROM}, migrate manually`,
      );
      return;
    }
    const quote = statement.field("source")?.text()[0] ?? '"';
    const keyword = /^import\s+type\b/.test(statement.text())
      ? "import type"
      : "import";
    const moved: string[] = [];
    const values: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } }))
      if (spec.field("name")?.text() === "CardProps") {
        moved.push(spec.text());
        warn(
          where(spec),
          "SD3 `CardProps` has no `headingText`, `image` or other content props, they are children. Check its uses",
        );
      }
    if (i === 0)
      for (const name of [...used].sort().reverse())
        if (!sd3.has(name)) {
          const l = localOf(name);
          values.unshift(l === name ? name : `${name} as ${l}`);
        }
    if (values.length || moved.length)
      edits.push(statement.replace(sd3Import(keyword, quote, values, moved)));
    else {
      const { start, end } = statement.range();
      edits.push({
        startPos: start.index,
        endPos: end.index + (text[end.index] === "\n" ? 1 : 0),
        insertedText: "",
      });
    }
  });
  if (from)
    warnOtherUses(
      root,
      from,
      `\`${from}\` passed around, its content props are now children. Migrate manually`,
    );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
