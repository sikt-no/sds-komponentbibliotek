import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  attrsOf,
  type Node,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-chip";

/** SDS name → SD3 name, for components and their prop types. */
const NAMES: Record<string, string> = {
  ChipToggle: "FilterChip",
  ChipButton: "InputChip",
  ChipToggleProps: "FilterChipProps",
  ChipButtonProps: "InputChipProps",
};

/**
 * `<ChipToggle checked>` → `<FilterChip pressed>`, `<ChipButton>` → `<InputChip>`.
 * Prop types are imported under their SDS name.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  const imported = new Set(
    rootNode
      .findAll({
        rule: {
          kind: "import_statement",
          has: { field: "source", regex: `^.${TO}.$` },
        },
      })
      .flatMap((s) => s.findAll({ rule: { kind: "import_specifier" } }))
      .map((s) => (s.field("alias") ?? s.field("name"))?.text()),
  );
  // An unaliased component whose SD3 name is already taken gets `Sd3<Name>`.
  const localOf = (name: string) =>
    !imported.has(name) &&
    rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } })
      ? `Sd3${name}`
      : name;

  // SDS local name of a component → its SD3 local name.
  const renames = new Map<string, { to: string; toggle: boolean }>();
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
    const specs = named
      .findAll({ rule: { kind: "import_specifier" } })
      .flatMap((spec) => {
        const name = spec.field("name")?.text() ?? "";
        const alias = spec.field("alias")?.text();
        const type = spec.text().startsWith("type ") ? "type " : "";
        const sd3 = NAMES[name] as string | undefined;
        if (!sd3) return [];
        if (name.endsWith("Props"))
          return [`${type}${sd3} as ${alias ?? name}`];
        const to = alias ?? localOf(sd3);
        renames.set(alias ?? name, { to, toggle: name === "ChipToggle" });
        return [to === sd3 ? sd3 : `${sd3} as ${to}`];
      });
    const keyword = /^import\s+type\b/.test(statement.text())
      ? "import type"
      : "import";
    const quote = statement.field("source")?.text()[0] ?? '"';
    edits.push(
      statement.replace(
        `${keyword} { ${specs.join(", ")} } from ${quote}${TO}${quote};`,
      ),
    );
  }

  for (const [from, { to, toggle }] of renames) {
    for (const tag of tagsNamed(root, from)) {
      const attrs = attrsOf(tag);
      if (attrs.some((a) => a.name === null))
        warn(
          where(tag),
          `\`<${from} {...spread}>\` may set ${toggle ? "`checked` (now `pressed`) or " : ""}\`type\`, migrate manually`,
        );
      for (const a of attrs) {
        if (toggle && a.name === "checked")
          edits.push({
            startPos: a.node.range().start.index,
            endPos: a.node.range().start.index + "checked".length,
            insertedText: "pressed",
          });
        if (a.name === "type")
          warn(
            where(a.node),
            `SD3 \`${to}\` is always \`type="button"\`, migrate manually`,
          );
      }
    }
    if (from !== to)
      for (const id of rootNode.findAll({
        rule: {
          kind: "identifier",
          regex: `^${from}$`,
          not: { inside: { kind: "import_statement", stopBy: "end" } },
        },
      }))
        edits.push(id.replace(to));
    warnOtherUses(
      root,
      from,
      `\`${from}\` passed around, check its \`checked\` and \`type\` props`,
    );
  }

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
