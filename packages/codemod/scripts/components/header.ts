import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  literal,
  type Node,
  openTag,
  quoteAttr,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-header";

/** SDS props that become SD3 children. */
const MOVED = new Set([
  "topSlot",
  "leftSlot",
  "rightSlot",
  "applicationStatus",
  "skipLinkId",
  "skipLinkText",
  "logoLink",
  "logoText",
]);

/** `expr` inside `{expr}`, or null. */
const expressionOf = (value: Node | null | undefined): Node | null =>
  value?.is("jsx_expression")
    ? (value.children().find((c) => c.isNamed()) ?? null)
    : null;

/**
 * SDS `Header` rendered the skip link, logo and slots from props, SD3 `Header` takes them as children:
 * `<Header><Header.SkipLink /><Header.Content>{logo}{leftSlot}{children}{rightSlot}</Header.Content>{applicationStatus}</Header>`.
 * `topSlot` goes before the `Header`, as in SDS.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  let from: string | null = null;
  for (const statement of rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  })) {
    const named = statement.find({ rule: { kind: "named_imports" } });
    if (!named) {
      warn(
        where(statement),
        `default or namespace import of ${FROM}, migrate manually`,
      );
      continue;
    }
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text();
      if (name === "Header")
        from = (spec.field("alias") ?? spec.field("name"))?.text() ?? null;
      if (name === "HeaderProps")
        warn(
          where(spec),
          "SD3 `HeaderProps` has no slot, skip link or logo props, they are children. Check its uses",
        );
    }
    const source = statement.field("source");
    if (source)
      edits.push(source.replace(`${source.text()[0]}${TO}${source.text()[0]}`));
  }
  if (!from) return edits.length ? rootNode.commitEdits(edits) : null;

  for (const tag of tagsNamed(root, from)) {
    const selfClosing = tag.is("jsx_self_closing_element");
    const element = selfClosing ? tag : (tag.parent() ?? tag);
    const attrs = attrsOf(tag);
    const byName = new Map(attrs.map((a) => [a.name, a]));
    const value = (key: string) => byName.get(key)?.value ?? null;
    if (byName.has(null))
      warn(
        where(tag),
        `\`<${from} {...spread}>\` may set slots, \`logoLink\` or skip link props, migrate manually`,
      );

    // A slot prop as children: `{<X />}` → `<X />`, `{x}` → `{x}`.
    const slot = (key: string) => {
      const v = value(key);
      return v ? asChild(v) : "";
    };

    // Skip link: `href="#main"` and "Gå til innhold" were the SDS defaults.
    const skipId = value("skipLinkId");
    const skipIdText = skipId ? literal(skipId) : "main";
    const href =
      skipIdText !== null
        ? quoteAttr("href", `#${skipIdText}`)
        : `href={\`#\${${expressionOf(skipId)?.text() ?? ""}}\`}`;
    const skipText = value("skipLinkText");
    const skipLink = `${openTag(`${from}.SkipLink`, [href])}${skipText ? asChild(skipText) : "Gå til innhold"}</${from}.SkipLink>`;

    // Logo: `logoLink` was cloned with the logo as its children.
    const logoText = value("logoText");
    const logo = openTag(
      `${from}.Logo`,
      logoText
        ? [
            byName
              .get("logoText")
              ?.node.text()
              .replace(/^logoText/, "productName") ?? "",
          ]
        : [],
      true,
    );
    const logoLinkValue = value("logoLink");
    const linkElement = expressionOf(logoLinkValue);
    let logoPart = logo;
    if (linkElement?.is("jsx_self_closing_element")) {
      const inner = linkElement.text().replace(/\s*\/>$/, ">");
      const name = (linkElement.field("name") as Node | null)?.text() ?? "";
      logoPart = `<${from}.LogoLink asChild>${inner}${logo}</${name}></${from}.LogoLink>`;
    } else if (linkElement?.is("jsx_element")) {
      const open = linkElement.field("open_tag") as Node | null;
      const close = linkElement.field("close_tag") as Node | null;
      logoPart = `<${from}.LogoLink asChild>${open?.text() ?? ""}${logo}${close?.text() ?? ""}</${from}.LogoLink>`;
    } else if (logoLinkValue)
      warn(
        where(tag),
        "`logoLink` isn't a JSX element, wrap `<Header.Logo />` in `<Header.LogoLink>` manually",
      );

    const closeTag = selfClosing ? null : element.field("close_tag");
    const children =
      selfClosing || !closeTag
        ? ""
        : text
            .slice(tag.range().end.index, closeTag.range().start.index)
            .trim();
    const content = [
      logoPart,
      slot("leftSlot"),
      children,
      slot("rightSlot"),
    ].join("");
    const next = attrs
      .filter((a) => !MOVED.has(a.name ?? ""))
      .map((a) => a.node.text());
    const header = `${openTag(from, next)}${skipLink}<${from}.Content>${content}</${from}.Content>${slot("applicationStatus")}</${from}>`;
    const top = slot("topSlot");
    if (top)
      warn(
        where(tag),
        "`topSlot` is now rendered before `<Header>` in a fragment, check the layout",
      );
    edits.push(element.replace(top ? `<>${top}${header}</>` : header));
  }
  warnOtherUses(
    root,
    from,
    `\`${from}\` passed around, its slots are now children. Migrate manually`,
  );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
