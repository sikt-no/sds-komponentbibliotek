import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  attrsOf,
  childrenOf,
  literal,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-breadcrumbs";

/** SDS prop types → SD3 type, imported under the SDS name. */
const TYPES: Record<string, string> = {
  BreadcrumbsProps: "BreadcrumbsProps",
  BreadcrumbItemProps: "BreadcrumbsItemProps",
};

const isTag = (node: Node) =>
  node.is("jsx_element") || node.is("jsx_self_closing_element");
const openOf = (node: Node) =>
  node.is("jsx_element") ? node.field("open_tag") : node;

/**
 * `<Breadcrumbs>` → SD3 `<Breadcrumbs>`,
 * `<BreadcrumbItem><a href>Text</a></BreadcrumbItem>` → `<Breadcrumbs.Item href>Text</Breadcrumbs.Item>`,
 * `<BreadcrumbItem><Link /></BreadcrumbItem>` → `<Breadcrumbs.Item asChild><Link /></Breadcrumbs.Item>`,
 * `<BreadcrumbItem>Text</BreadcrumbItem>` → `<Breadcrumbs.Item>Text</Breadcrumbs.Item>`.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  const statements = rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  });
  const specs = statements.flatMap((s) =>
    s.findAll({ rule: { kind: "import_specifier" } }),
  );
  const localOf = (name: string) => {
    const spec = specs.find(
      (s) => s.field("name")?.text() === name && !s.text().startsWith("type "),
    );
    return (spec?.field("alias") ?? spec?.field("name"))?.text() ?? null;
  };

  // SD3 `Breadcrumbs`: the one already imported, the SDS one's local name, or `Breadcrumbs` (`Sd3Breadcrumbs` when taken).
  const sd3Crumbs = rootNode
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: `^.${TO}.$` },
      },
    })
    .flatMap((s) => s.findAll({ rule: { kind: "import_specifier" } }))
    .find((s) => s.field("name")?.text() === "Breadcrumbs");
  const sdsCrumbs = localOf("Breadcrumbs");
  const sdsItem = localOf("BreadcrumbItem");
  const taken =
    rootNode.find({ rule: { kind: "identifier", regex: "^Breadcrumbs$" } }) !==
    null;
  const crumbs =
    (sd3Crumbs?.field("alias") ?? sd3Crumbs?.field("name"))?.text() ??
    sdsCrumbs ??
    (taken ? "Sd3Breadcrumbs" : "Breadcrumbs");
  const item = `${crumbs}.Item`;

  // Imports.
  let crumbsImported = Boolean(sd3Crumbs);
  for (const statement of statements) {
    const named = statement.find({ rule: { kind: "named_imports" } });
    if (!named) {
      warn(
        where(statement),
        `default or namespace import of ${FROM}, migrate manually`,
      );
      continue;
    }
    const keyword = /^import\s+type\b/.test(statement.text())
      ? "import type"
      : "import";
    const quote = statement.field("source")?.text()[0] ?? '"';
    const moved: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      const alias = spec.field("alias")?.text();
      const type = spec.text().startsWith("type ");
      if (!type && (name === "Breadcrumbs" || name === "BreadcrumbItem")) {
        if (!crumbsImported) {
          moved.push(
            crumbs === "Breadcrumbs"
              ? "Breadcrumbs"
              : `Breadcrumbs as ${crumbs}`,
          );
          crumbsImported = true;
        }
      } else if (name in TYPES) {
        const local = alias ?? name;
        const to = TYPES[name];
        moved.push(
          `${type ? "type " : ""}${to === local ? to : `${to} as ${local}`}`,
        );
        if (name === "BreadcrumbItemProps")
          warn(
            where(spec),
            "SDS `BreadcrumbItemProps` were `<li>` props, SD3 `BreadcrumbsItemProps` are `<a>` props. Check its uses",
          );
      }
    }
    if (moved.length)
      edits.push(
        statement.replace(
          `${keyword} { ${moved.join(", ")} } from ${quote}${TO}${quote};`,
        ),
      );
    else {
      const { start, end } = statement.range();
      const newline = text[end.index] === "\n" ? 1 : 0;
      edits.push({
        startPos: start.index,
        endPos: end.index + newline,
        insertedText: "",
      });
    }
  }

  /** Renames an opening or self-closing tag, and its closing tag. */
  const rename = (tag: Node, to: string) => {
    const name = tag.field("name");
    if (name) edits.push(name.replace(to));
    const element = tag.parent();
    if (tag.is("jsx_opening_element") && element?.is("jsx_element")) {
      const close = element.field("close_tag").field("name");
      if (close) edits.push(close.replace(to));
    }
  };

  if (sdsCrumbs && sdsCrumbs !== crumbs)
    for (const tag of tagsNamed(root, sdsCrumbs)) rename(tag, crumbs);

  if (sdsItem) {
    for (const tag of tagsNamed(root, sdsItem)) {
      const element = tag.is("jsx_self_closing_element")
        ? tag
        : (tag.parent() ?? tag);
      const itemAttrs = attrsOf(tag);
      if (itemAttrs.some((a) => a.name !== "key"))
        warn(
          where(tag),
          `props on \`<${sdsItem}>\` were on the \`<li>\`, on \`<${item}>\` they're on the link or text. Check them`,
        );
      if (element === tag) {
        rename(tag, item);
        continue;
      }

      const children = childrenOf(element).filter(
        (c) => !(c.is("jsx_text") && c.text().trim() === ""),
      );
      const [child] = children;
      if (children.length !== 1 || !isTag(child)) {
        if (
          children.some(
            (c) => isTag(c) || c.find({ rule: { kind: "jsx_element" } }),
          )
        )
          warn(
            where(tag),
            `\`<${sdsItem}>\` with more than a link or text, \`<${item}>\` takes \`href\` or one link with \`asChild\`. Migrate manually`,
          );
        rename(tag, item);
        continue;
      }

      const childOpen = openOf(child);
      const childName = childOpen.field("name")?.text() ?? "";
      // SD3 sets `aria-current="page"` on the last item itself.
      const childAttrs = attrsOf(childOpen).filter(
        (a) => !(a.name === "aria-current" && literal(a.value) === "page"),
      );
      const itemTexts = itemAttrs.map((a) => a.node.text());
      if (childName === "a") {
        const names = new Set(itemAttrs.map((a) => a.name).filter(Boolean));
        if (childAttrs.some((a) => a.name && names.has(a.name))) {
          warn(
            where(tag),
            `\`<${sdsItem}>\` and its \`<a>\` set the same prop, migrate manually`,
          );
          rename(tag, item);
          continue;
        }
        const attrs = [...itemTexts, ...childAttrs.map((a) => a.node.text())];
        if (child.is("jsx_self_closing_element")) {
          edits.push(element.replace(openTag(item, attrs, true)));
          continue;
        }
        const inner = text.slice(
          childOpen.range().end.index,
          // The closing tag is the element's last child.
          child.children().at(-1)?.range().start.index,
        );
        edits.push(
          element.replace(`${openTag(item, attrs)}${inner}</${item}>`),
        );
      } else if (/^[A-Z]|\./.test(childName)) {
        // A component, most likely a router link: SD3 renders it as the link.
        warn(
          where(tag),
          `\`<${childName}>\` in \`<${sdsItem}>\` is now rendered with \`asChild\`, check it renders an \`<a>\``,
        );
        rename(tag, item);
        const name = tag.field("name");
        if (name)
          edits.push({
            startPos: name.range().end.index,
            endPos: name.range().end.index,
            insertedText: " asChild",
          });
        const current = attrsOf(childOpen).find(
          (a) => a.name === "aria-current" && literal(a.value) === "page",
        );
        if (current) {
          let start = current.node.range().start.index;
          while (/\s/.test(text[start - 1])) start--;
          edits.push({
            startPos: start,
            endPos: current.node.range().end.index,
            insertedText: "",
          });
        }
      } else rename(tag, item);
    }
    warnOtherUses(
      root,
      sdsItem,
      `\`${sdsItem}\` passed around, it's now \`${item}\`. Migrate manually`,
    );
  }

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
