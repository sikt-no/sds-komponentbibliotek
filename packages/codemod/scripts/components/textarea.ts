import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  attrsOf,
  type Node,
  openTag,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";
import { FIELD, fieldChildren, nativeOnChange } from "./field.ts";

const FROM = "@sikt/sds-input";

/**
 * SDS `<TextArea label helpText errorText onChange={(event, value) => …} />` →
 * `<Field><Field.Label /><Field.Description /><Field.ValidationMessage /><Textarea /></Field>`.
 * The other `@sikt/sds-input` components stay.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
  // The stylesheet stays: the other `@sikt/sds-input` components still use it.
  const edits: Edit[] = [];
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
  const taken = (name: string) =>
    rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } }) !==
    null;
  const field = sd3.get("Field") ?? (taken("Field") ? "Sd3Field" : "Field");
  const textarea =
    sd3.get("Textarea") ?? (taken("Textarea") ? "Sd3Textarea" : "Textarea");
  const state = { needField: false, migrated: false };

  const sds = rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  });
  let from: string | null = null;
  for (const statement of sds)
    for (const spec of statement.findAll({
      rule: { kind: "import_specifier" },
    }))
      if (spec.field("name")?.text() === "TextArea")
        from = (spec.field("alias") ?? spec.field("name"))?.text() ?? null;

  if (from)
    for (const tag of tagsNamed(root, from)) {
      state.migrated = true;
      const selfClosing = tag.is("jsx_self_closing_element");
      const element = selfClosing ? tag : (tag.parent() ?? tag);
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      if (byName.has(null))
        warn(
          where(tag),
          `\`<${from} {...spread}>\` may set \`label\`, \`helpText\`, \`errorText\`, \`icon\` or \`onChange\`, migrate manually`,
        );
      if (byName.has("icon"))
        warn(where(tag), "SD3 `Textarea` has no `icon`, dropped it");

      const { label, help, error } = fieldChildren(byName, field);
      const onChange = byName.get("onChange")?.value;
      const handler = onChange?.is("jsx_expression")
        ? onChange.children().find((c) => c.isNamed())
        : null;
      const onChangeAttr = handler ? nativeOnChange(handler) : null;

      const fieldAttrs = attrs
        .filter((a) => a.name === "className" || a.name === "id")
        .map((a) => a.node.text());
      const textareaAttrs = attrs
        .filter((a) => !FIELD.has(a.name ?? "") && a.name !== "icon")
        .map((a) =>
          a.name === "onChange" && onChangeAttr ? onChangeAttr : a.node.text(),
        );
      const control = openTag(textarea, textareaAttrs, true);
      const wrap = label || help || error || fieldAttrs.length;
      if (wrap) state.needField = true;
      edits.push(
        element.replace(
          wrap
            ? `${openTag(field, fieldAttrs)}${label}${help}${error}${control}</${field}>`
            : control,
        ),
      );
    }

  // Imports: `TextArea` and `TextAreaProps` move to SD3, the rest stays on `@sikt/sds-input`.
  sds.forEach((statement, i) => {
    const named = statement.find({ rule: { kind: "named_imports" } });
    if (!named) return;
    const quote = statement.field("source")?.text()[0] ?? '"';
    const keyword = /^import\s+type\b/.test(statement.text())
      ? "import type"
      : "import";
    const moved: string[] = [];
    const kept: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      const alias = spec.field("alias")?.text() ?? name;
      const type = spec.text().startsWith("type ") ? "type " : "";
      if (name === "TextArea") continue;
      if (name === "TextAreaProps") {
        moved.push(`${type}TextareaProps as ${alias}`);
        warn(
          where(spec),
          "SD3 `TextareaProps` are the native `<textarea>` props: `label`, `helpText`, `errorText` and `icon` are gone, check its uses",
        );
      } else kept.push(spec.text());
    }
    if (i === 0 && state.migrated) {
      if (!sd3.has("Textarea"))
        moved.unshift(
          textarea === "Textarea" ? "Textarea" : `Textarea as ${textarea}`,
        );
      if (state.needField && !sd3.has("Field"))
        moved.push(field === "Field" ? "Field" : `Field as ${field}`);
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
      `\`${from}\` passed around, it's now \`Textarea\` in a \`Field\`. Migrate manually`,
    );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
