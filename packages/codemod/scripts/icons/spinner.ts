import type { Codemod, Edit } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import { TO } from "../jsx.ts";

const FROM = "@sikt/sds-icons";

/**
 * `SpinnerIcon` from `@sikt/sds-icons` → `Spinner` from `@sikt/sd3-design-system`.
 * Same props, so only the import and the name change. `Sd3Spinner` if `Spinner` is taken.
 */
const codemod: Codemod<TSX> = (root) => {
  const rootNode = root.root();
  const imports = rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  });
  const specs = imports.flatMap((statement) =>
    statement
      .findAll({ rule: { kind: "import_specifier" } })
      .filter((s) => s.field("name")?.text() === "SpinnerIcon")
      .map((spec) => ({ statement, spec })),
  );
  if (!specs.length) return Promise.resolve(null);

  const edits: Edit[] = [];
  const sd3 = rootNode.find({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${TO}.$` },
    },
  });
  const sd3Specs = sd3?.findAll({ rule: { kind: "import_specifier" } }) ?? [];
  const existing = sd3Specs.find((s) => s.field("name")?.text() === "Spinner");
  const taken = rootNode
    .findAll({ rule: { kind: "identifier", regex: "^Spinner$" } })
    .some(
      (id) => !existing || !id.inside({ rule: { kind: "import_statement" } }),
    );

  // Local name of the SD3 Spinner, and the specifier that imports it.
  const alias = specs[0].spec.field("alias")?.text();
  const local =
    (existing?.field("alias") ?? existing?.field("name"))?.text() ??
    alias ??
    (taken ? "Sd3Spinner" : "Spinner");
  const specifier = local === "Spinner" ? "Spinner" : `Spinner as ${local}`;

  // Rename uses of the old name, `SpinnerIcon` or its alias, when the SD3 one differs,
  // e.g. when the file already imports SD3 `Spinner`.
  const oldName = alias ?? "SpinnerIcon";
  if (oldName !== local)
    for (const id of rootNode.findAll({
      rule: {
        kind: "identifier",
        regex: `^${oldName}$`,
        not: { inside: { kind: "import_statement", stopBy: "end" } },
      },
    }))
      edits.push(id.replace(local));

  let added = Boolean(existing);
  const named = sd3?.find({ rule: { kind: "named_imports" } });
  if (!added && named) {
    const close = named.range().end.index - 1;
    const last = sd3Specs.at(-1);
    edits.push({
      startPos: last ? last.range().end.index : close,
      endPos: last ? last.range().end.index : close,
      insertedText: last ? `, ${specifier}` : ` ${specifier} `,
    });
    added = true;
  }

  for (const statement of new Set(specs.map((s) => s.statement))) {
    const source = statement.field("source")?.text() ?? `"${FROM}"`;
    const quote = source[0];
    const rest = statement
      .findAll({ rule: { kind: "import_specifier" } })
      .filter((s) => s.field("name")?.text() !== "SpinnerIcon")
      .map((s) => s.text());
    const lines = [
      !added && `import { ${specifier} } from ${quote}${TO}${quote};`,
      rest.length && `import { ${rest.join(", ")} } from ${source};`,
    ].filter(Boolean);
    added = true;
    if (lines.length) {
      edits.push(statement.replace(lines.join("\n")));
    } else {
      const { start, end } = statement.range();
      const newline = rootNode.text()[end.index] === "\n" ? 1 : 0;
      edits.push({
        startPos: start.index,
        endPos: end.index + newline,
        insertedText: "",
      });
    }
  }

  edits.sort((a, b) => a.startPos - b.startPos);
  return Promise.resolve(rootNode.commitEdits(edits));
};

export default codemod;
