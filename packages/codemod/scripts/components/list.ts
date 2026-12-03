import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import { removeStylesheetImports, TO } from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-list";

/** SDS list components and their `List.*` subcomponent in SD3. */
const COMPONENTS: Record<string, string> = {
  UnorderedList: "Unordered",
  OrderedList: "Ordered",
  DescriptionList: "Description",
  ListItem: "Item",
  DescriptionTerm: "Term",
  DescriptionDetails: "Details",
};

/** SDS prop types and the SD3 type they're imported as, under their SDS name. */
const TYPES: Record<string, string> = {
  ListItemProps: "ListItemProps",
  DescriptionTermProps: "DescriptionProps",
  DescriptionDetailsProps: "DescriptionProps",
};

/**
 * `<UnorderedList>`, `<OrderedList>`, `<DescriptionList>`, `<ListItem>`, `<DescriptionTerm>`, `<DescriptionDetails>`
 * → `<List.Unordered>`, `<List.Ordered>`, `<List.Description>`, `<List.Item>`, `<List.Term>`, `<List.Details>`.
 * Same props, SD3 adds `hideListStyle`.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const edits: Edit[] = removeStylesheetImports(root, FROM);

  // `List`, or `Sd3List` when the file already has a `List`.
  const sd3List = rootNode
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: `^.${TO}.$` },
      },
    })
    .flatMap((s) => s.findAll({ rule: { kind: "import_specifier" } }))
    .find((s) => s.field("name")?.text() === "List");
  const taken =
    !sd3List &&
    rootNode.find({ rule: { kind: "identifier", regex: "^List$" } }) !== null;
  const list =
    (sd3List?.field("alias") ?? sd3List?.field("name"))?.text() ??
    (taken ? "Sd3List" : "List");
  const state = { needList: !sd3List };

  // Local name → `List.Sub`.
  const renames = new Map<string, string>();
  for (const statement of rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  })) {
    const named = statement.find({ rule: { kind: "named_imports" } });
    if (!named) {
      warn(
        location(root, statement),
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
      const local = spec.field("alias")?.text() ?? name;
      const type = spec.text().startsWith("type ") ? "type " : "";
      if (COMPONENTS[name]) {
        renames.set(local, `${list}.${COMPONENTS[name]}`);
        if (state.needList) {
          moved.push(list === "List" ? "List" : `List as ${list}`);
          state.needList = false;
        }
      } else if (TYPES[name]) {
        moved.push(
          TYPES[name] === local
            ? type + local
            : `${type}${TYPES[name]} as ${local}`,
        );
      } else {
        kept.push(spec.text());
        warn(
          location(root, spec),
          name === "ListProps"
            ? "`ListProps` is now `UnorderedListProps`, `OrderedListProps` or `DescriptionProps`, migrate manually"
            : `\`${name}\` has no SD3 equivalent, migrate manually`,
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
      const newline = rootNode.text()[end.index] === "\n" ? 1 : 0;
      edits.push({
        startPos: start.index,
        endPos: end.index + newline,
        insertedText: "",
      });
    }
  }

  // JSX tag names and other references, e.g. `const Tag = ordered ? OrderedList : UnorderedList`.
  for (const [local, to] of renames)
    for (const id of rootNode.findAll({
      rule: {
        kind: "identifier",
        regex: `^${local}$`,
        not: { inside: { kind: "import_statement", stopBy: "end" } },
      },
    }))
      edits.push(id.replace(to));

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
