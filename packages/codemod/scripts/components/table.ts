import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  type Attr,
  asChild,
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

const FROM = "@sikt/sds-table";

/** SDS table parts that become native elements. */
const NATIVE: Record<string, string> = {
  TableHead: "thead",
  TableBody: "tbody",
  TableFoot: "tfoot",
  TableRow: "tr",
};

/** SDS table parts that become `Table.*` subcomponents. */
const PARTS: Record<string, string> = {
  TableHeader: "Header",
  TableCell: "Cell",
};

/** SDS prop types that keep their name in SD3. */
const TYPES = new Set(["TableProps", "TableHeaderProps", "TableCellProps"]);

/**
 * `<Table caption showCaption>` → `<Table><Table.Caption variant="hidden" | "under-table">`,
 * `<TableHead>`, `<TableBody>`, `<TableFoot>`, `<TableRow>` → `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`,
 * `<TableHeader>`, `<TableCell data-th>` → `<Table.Header>`, `<Table.Cell>`.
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

  // SD3 `Table`: the one already imported, the SDS `Table`'s local name, or `Table` (`Sd3Table` when taken).
  const sd3Table = rootNode
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: `^.${TO}.$` },
      },
    })
    .flatMap((s) => s.findAll({ rule: { kind: "import_specifier" } }))
    .find((s) => s.field("name")?.text() === "Table");
  const sdsTable = localOf("Table");
  const taken =
    rootNode.find({ rule: { kind: "identifier", regex: "^Table$" } }) !== null;
  const table =
    (sd3Table?.field("alias") ?? sd3Table?.field("name"))?.text() ??
    sdsTable ??
    (taken ? "Sd3Table" : "Table");
  const needsTable =
    !sd3Table &&
    (sdsTable !== null || Object.keys(PARTS).some((p) => localOf(p) !== null));

  // Imports.
  let tableImported = false;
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
    const kept: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      const type = spec.text().startsWith("type ");
      if (!type && (name === "Table" || name in PARTS || name in NATIVE)) {
        if (needsTable && !tableImported && !(name in NATIVE)) {
          moved.push(table === "Table" ? "Table" : `Table as ${table}`);
          tableImported = true;
        }
      } else if (TYPES.has(name)) {
        moved.push(spec.text());
        if (name === "TableProps")
          warn(
            where(spec),
            "SD3 `TableProps` has no `caption`, `showCaption` or `wrapperProps`. Check its uses",
          );
      } else {
        kept.push(spec.text());
        warn(
          where(spec),
          `\`${name}\` has no SD3 equivalent, use the native element's props, e.g. \`HTMLAttributes<HTMLTable${name === "TableRowProps" ? "Row" : "Section"}Element>\``,
        );
      }
    }
    const lines = [
      moved.length &&
        `${keyword} { ${moved.join(", ")} } from ${quote}${TO}${quote};`,
      kept.length &&
        `${keyword} { ${kept.join(", ")} } from ${quote}${FROM}${quote};`,
    ].filter(Boolean);
    if (lines.length) edits.push(statement.replace(lines.join("\n")));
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

  /** Removes an attribute and the whitespace before it. */
  const removeAttr = (attr: Attr) => {
    let start = attr.node.range().start.index;
    while (/\s/.test(text[start - 1])) start--;
    edits.push({
      startPos: start,
      endPos: attr.node.range().end.index,
      insertedText: "",
    });
  };
  /** Renames an opening or self-closing tag, and its closing tag. */
  const rename = (tag: Node, to: string, extra = "") => {
    const name = tag.field("name");
    if (name) edits.push(name.replace(to + extra));
    const element = tag.parent();
    if (tag.is("jsx_opening_element") && element?.is("jsx_element")) {
      const close = element.field("close_tag").field("name");
      if (close) edits.push(close.replace(to));
    }
  };

  const sections = new Set(["thead", "tbody", "tfoot"]);
  const body = new Set(["tbody", "tfoot"]);
  for (const [name, to] of Object.entries(NATIVE)) {
    const local = localOf(name);
    if (!local) continue;
    if (sections.has(to)) sections.add(local);
    if (body.has(to)) body.add(local);
    for (const tag of tagsNamed(root, local)) rename(tag, to);
    warnOtherUses(
      root,
      local,
      `\`${local}\` passed around, it's now a native \`<${to}>\`. Migrate manually`,
    );
  }

  for (const [name, part] of Object.entries(PARTS)) {
    const local = localOf(name);
    if (!local) continue;
    for (const tag of tagsNamed(root, local)) {
      const attrs = attrsOf(tag);
      let extra = "";
      if (part === "Cell")
        attrs.filter((a) => a.name === "data-th").forEach(removeAttr);
      // SD3 `Table.Header` defaults to `scope="col"`, so a header in a body or footer row gets `scope="row"`.
      if (part === "Header" && !attrs.some((a) => a.name === "scope")) {
        const sectionName = tag
          .ancestors()
          .filter((a) => a.is("jsx_element"))
          .map((a) => a.field("open_tag").field("name")?.text() ?? "")
          .find((n) => sections.has(n));
        if (sectionName && body.has(sectionName)) extra = ' scope="row"';
      }
      rename(tag, `${table}.${part}`, extra);
    }
    warnOtherUses(
      root,
      local,
      `\`${local}\` passed around, it's now \`${table}.${part}\`. Migrate manually`,
    );
  }

  if (sdsTable) {
    for (const tag of tagsNamed(root, sdsTable)) {
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      const show = byName.get("showCaption");
      const showValue = !show
        ? "false"
        : show.value?.text() === "{false}"
          ? "false"
          : show.value?.text() === "{true}"
            ? "true"
            : literal(show.value);
      if (
        byName.has(null) ||
        byName.has("wrapperProps") ||
        showValue === null
      ) {
        warn(
          where(tag),
          `\`<${sdsTable}>\` with \`{...spread}\`, \`wrapperProps\` or a dynamic \`showCaption\`: SD3 \`Table\` has no wrapper, and the caption is \`<${table}.Caption>\`. Migrate manually`,
        );
        if (table !== sdsTable) rename(tag, table);
        continue;
      }
      if (byName.has("className"))
        warn(
          where(tag),
          "`className` was on the SDS scroll wrapper `<div>`, in SD3 it's on the `<table>`. Check your styles",
        );
      const captionValue = byName.get("caption")?.value;
      const caption = captionValue
        ? `<${table}.Caption variant="${showValue === "true" ? "under-table" : "hidden"}">${asChild(captionValue)}</${table}.Caption>`
        : "";
      if (tag.is("jsx_self_closing_element")) {
        const rest = attrs
          .filter((a) => a.name !== "caption" && a.name !== "showCaption")
          .map((a) => a.node.text());
        edits.push(
          tag.replace(
            caption
              ? `${openTag(table, rest)}${caption}</${table}>`
              : openTag(table, rest, true),
          ),
        );
        continue;
      }
      for (const a of attrs)
        if (a.name === "caption" || a.name === "showCaption") removeAttr(a);
      if (table !== sdsTable) rename(tag, table);
      const end = tag.range().end.index;
      if (caption)
        edits.push({ startPos: end, endPos: end, insertedText: caption });
    }
    warnOtherUses(
      root,
      sdsTable,
      `\`${sdsTable}\` passed around, \`caption\` is now \`<${table}.Caption>\`. Migrate manually`,
    );
  }

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
