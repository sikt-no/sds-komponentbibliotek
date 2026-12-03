import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  attrsOf,
  literal,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-footer";

/**
 * SDS `<Footer lang logoHref>` rendered the logo itself, SD3 `Footer` takes it as children:
 * `<Footer><Footer.Link href={logoHref}><Footer.Logo lang /></Footer.Link>{children}</Footer>`.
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
      if (name === "Footer")
        from = (spec.field("alias") ?? spec.field("name"))?.text() ?? null;
      if (name === "FooterProps")
        warn(
          where(spec),
          "SD3 `FooterProps` has no `lang` or `logoHref`, the logo is a child. Check its uses",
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
    if (byName.has(null))
      warn(
        where(tag),
        `\`<${from} {...spread}>\` may set \`lang\` or \`logoHref\`, migrate manually`,
      );

    const lang = byName.get("lang");
    const logo = openTag(`${from}.Logo`, lang ? [lang.node.text()] : [], true);
    const href = byName.get("logoHref");
    const hrefValue = href ? literal(href.value) : "//sikt.no";
    const link = (value: string) =>
      `${openTag(`${from}.Link`, [`href=${value}`])}${logo}</${from}.Link>`;
    const logoPart = !href
      ? link('"//sikt.no"')
      : hrefValue === ""
        ? logo
        : hrefValue !== null
          ? link(href.value?.text() ?? "")
          : `{${href.value?.text().slice(1, -1) ?? ""} ? ${link(href.value?.text() ?? "")} : ${logo}}`;

    const next = attrs
      .filter((a) => a.name !== "lang" && a.name !== "logoHref")
      .map((a) => a.node.text());
    const closeTag = selfClosing ? null : element.field("close_tag");
    const inner =
      selfClosing || !closeTag
        ? ""
        : text
            .slice(tag.range().end.index, closeTag.range().start.index)
            .trim();
    edits.push(
      element.replace(`${openTag(from, next)}${logoPart}${inner}</${from}>`),
    );
  }
  warnOtherUses(
    root,
    from,
    `\`${from}\` passed around, the logo is now a child. Migrate manually`,
  );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
