import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  attrsOf,
  importsFromSd3,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-notification";

/**
 * `<Notification variant count maxCount />` → `<Badge variant maxNumber>{count}</Badge>`.
 * Variant names are the same, only the default differs (SDS `info`, SD3 `brand`).
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  // Local name of `Notification` and the name it becomes.
  let from: string | null = null;
  let to = "Badge";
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
    const typeOnly = /^import\s+type\b/.test(statement.text());
    const quote = statement.field("source")?.text()[0] ?? '"';
    const moved: string[] = [];
    const kept: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text();
      const alias = spec.field("alias")?.text();
      if (name === "Notification") {
        from = alias ?? name;
        to = alias ?? "Badge";
        // The button codemod may already have imported `Badge` for `Badge.Position`.
        if (alias || !importsFromSd3(root, "Badge"))
          moved.push(alias ? `Badge as ${alias}` : "Badge");
      } else {
        kept.push(spec.text());
        warn(
          where(spec),
          `\`${spec.text()}\` has no SD3 equivalent, migrate manually`,
        );
      }
    }
    const keyword = typeOnly ? "import type" : "import";
    const lines = [
      moved.length &&
        `${keyword} { ${moved.join(", ")} } from ${quote}${TO}${quote};`,
      kept.length &&
        `${keyword} { ${kept.join(", ")} } from ${quote}${FROM}${quote};`,
    ].filter(Boolean);
    if (lines.length) edits.push(statement.replace(lines.join("\n")));
    else {
      // Nothing left to import: drop the statement and its line.
      const { start, end } = statement.range();
      const newline = rootNode.text()[end.index] === "\n" ? 1 : 0;
      edits.push({
        startPos: start.index,
        endPos: end.index + newline,
        insertedText: "",
      });
    }
  }
  if (!from) return edits.length ? rootNode.commitEdits(edits) : null;

  for (const tag of tagsNamed(root, from)) {
    const selfClosing = tag.is("jsx_self_closing_element");
    const element = selfClosing ? tag : (tag.parent() ?? tag);
    const closing = selfClosing ? null : element.field("close_tag");
    const attrs = attrsOf(tag);
    const byName = new Map(attrs.map((a) => [a.name, a]));
    if (byName.has(null))
      warn(
        where(tag),
        `\`<${from} {...spread}>\` may set \`count\` or \`maxCount\`, migrate manually`,
      );

    const count = byName.get("count")?.value;
    const next = [
      // First, so a spread can still override it.
      ...(byName.has("variant") ? [] : ['variant="info"']),
      ...attrs
        .filter((a) => a.name !== "count")
        .map((a) =>
          a.name === "maxCount"
            ? a.node.text().replace(/^maxCount/, "maxNumber")
            : a.node.text(),
        ),
    ];
    const countChild = count
      ? count.is("string")
        ? count.text().slice(1, -1)
        : count.text()
      : null;

    if (countChild) {
      // SDS ignored children, the count was the content.
      edits.push(element.replace(`${openTag(to, next)}${countChild}</${to}>`));
    } else {
      edits.push(tag.replace(openTag(to, next, selfClosing)));
      if (closing) edits.push(closing.replace(`</${to}>`));
    }
  }

  if (from !== to)
    warnOtherUses(root, from, `\`${from}\` is now \`${to}\`, migrate manually`);

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
