import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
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
import { nativeOnChange } from "./field.ts";

const FROM = "@sikt/sds-checkbox";

/**
 * `<CheckboxInput label error onChange={(event, isChecked) => …} />` →
 * `<Checkbox aria-invalid onChange={(event) => …}>label</Checkbox>`.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  const sd3 = rootNode
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: `^.${TO}.$` },
      },
    })
    .flatMap((s) => s.findAll({ rule: { kind: "import_specifier" } }))
    .find((s) => s.field("name")?.text() === "Checkbox");
  const checkbox =
    (sd3?.field("alias") ?? sd3?.field("name"))?.text() ??
    (rootNode.find({ rule: { kind: "identifier", regex: "^Checkbox$" } })
      ? "Sd3Checkbox"
      : "Checkbox");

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
    const keyword = /^import\s+type\b/.test(statement.text())
      ? "import type"
      : "import";
    const quote = statement.field("source")?.text()[0] ?? '"';
    const specs: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text();
      const alias = spec.field("alias")?.text() ?? name;
      const type = spec.text().startsWith("type ") ? "type " : "";
      if (name === "CheckboxInput") {
        from = alias ?? null;
        if (!sd3)
          specs.push(
            checkbox === "Checkbox" ? "Checkbox" : `Checkbox as ${checkbox}`,
          );
      } else if (name === "CheckboxInputProps") {
        specs.push(`${type}CheckboxProps as ${alias ?? ""}`);
        warn(
          where(spec),
          "SD3 `CheckboxProps` has `children` instead of `label`, `aria-invalid` instead of `error` and a native `onChange`. Check its uses",
        );
      } else specs.push(spec.text());
    }
    if (specs.length)
      edits.push(
        statement.replace(
          `${keyword} { ${specs.join(", ")} } from ${quote}${TO}${quote};`,
        ),
      );
    else {
      const { start, end } = statement.range();
      edits.push({
        startPos: start.index,
        endPos: end.index + (rootNode.text()[end.index] === "\n" ? 1 : 0),
        insertedText: "",
      });
    }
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
        `\`<${from} {...spread}>\` may set \`label\`, \`error\` or \`onChange\`, migrate manually`,
      );

    const next = attrs.flatMap((a) => {
      if (a.name === "label") return [];
      if (a.name === "error") {
        const lit = literal(a.value);
        const expr = a.value?.text().slice(1, -1);
        if (lit === "true" || expr === "true") return ["aria-invalid"];
        if (lit !== null || expr === "false") return [];
        return [`aria-invalid={${a.value?.text().slice(1, -1) ?? ""}}`];
      }
      if (a.name === "onChange") {
        const handler = a.value?.is("jsx_expression")
          ? a.value.children().find((c) => c.isNamed())
          : null;
        return [
          (handler && nativeOnChange(handler, "checked")) ?? a.node.text(),
        ];
      }
      return [a.node.text()];
    });

    const label = byName.get("label")?.value;
    if (!label)
      warn(
        where(tag),
        "SD3 `Checkbox` takes its label as children and requires one. Add a visible label, or keep `aria-label` and pass an empty label manually",
      );
    edits.push(
      element.replace(
        label
          ? `${openTag(checkbox, next)}${asChild(label)}</${checkbox}>`
          : openTag(checkbox, next, true),
      ),
    );
  }
  warnOtherUses(
    root,
    from,
    `\`${from}\` is now \`${checkbox}\`, migrate manually`,
  );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
