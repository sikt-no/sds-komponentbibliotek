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

type Sd3Name = "Textarea" | "Input";

/** SDS components → SD3 component, and the `type` the SDS one set. */
const COMPONENTS: Record<string, { to: Sd3Name; type?: string }> = {
  TextArea: { to: "Textarea" },
  TextInput: { to: "Input", type: "text" },
  EmailInput: { to: "Input", type: "email" },
  NumberInput: { to: "Input", type: "number" },
  PasswordInput: { to: "Input", type: "password" },
  TelInput: { to: "Input", type: "tel" },
};

/**
 * SDS `<TextArea>`, `<TextInput>`… with `label helpText errorText onChange={(event, value) => …}` →
 * `<Field><Field.Label /><Field.Description /><Field.ValidationMessage /><Textarea /></Field>`, or `<Input type="…" />`.
 * `Input` and `SearchInput` stay on `@sikt/sds-input`, and so does its stylesheet.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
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
  const sds = rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  });
  // SDS local name → SDS component name.
  const components = new Map<string, string>();
  for (const statement of sds)
    for (const spec of statement.findAll({
      rule: { kind: "import_specifier" },
    })) {
      const name = spec.field("name")?.text() ?? "";
      if (name in COMPONENTS)
        components.set(
          (spec.field("alias") ?? spec.field("name"))?.text() ?? "",
          name,
        );
    }
  // Taken names, such as SDS `Input`, which stays, get an `Sd3` prefix.
  const localOf = (name: string) =>
    sd3.get(name) ??
    (rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } })
      ? `Sd3${name}`
      : name);
  const names: Record<Sd3Name | "Field", string> = {
    Textarea: localOf("Textarea"),
    Input: localOf("Input"),
    Field: localOf("Field"),
  };
  const used = new Set<Sd3Name | "Field">();

  for (const [from, name] of components)
    for (const tag of tagsNamed(root, from)) {
      const { to: sd3Name, type } = COMPONENTS[name];
      const to = names[sd3Name];
      used.add(sd3Name);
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
        warn(where(tag), `SD3 \`${sd3Name}\` has no \`icon\`, dropped it`);

      const { label, help, error } = fieldChildren(byName, names.Field);
      const onChange = byName.get("onChange")?.value;
      const handler = onChange?.is("jsx_expression")
        ? onChange.children().find((c) => c.isNamed())
        : null;
      const onChangeAttr = handler ? nativeOnChange(handler) : null;

      const fieldAttrs = attrs
        .filter((a) => a.name === "className" || a.name === "id")
        .map((a) => a.node.text());
      const controlAttrs = [
        // SDS set it before the props, so a `type` prop wins.
        ...(type && !byName.has("type") ? [`type="${type}"`] : []),
        ...attrs
          .filter((a) => !FIELD.has(a.name ?? "") && a.name !== "icon")
          .map((a) =>
            a.name === "onChange" && onChangeAttr
              ? onChangeAttr
              : a.node.text(),
          ),
      ];
      const control = openTag(to, controlAttrs, true);
      const wrap = label || help || error || fieldAttrs.length;
      if (wrap) used.add("Field");
      edits.push(
        element.replace(
          wrap
            ? `${openTag(names.Field, fieldAttrs)}${label}${help}${error}${control}</${names.Field}>`
            : control,
        ),
      );
    }

  // Imports: the migrated components and `TextAreaProps` move to SD3, the rest stays.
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
      if (name in COMPONENTS) continue;
      if (name === "TextAreaProps") {
        moved.push(`${type}TextareaProps as ${alias}`);
        warn(
          where(spec),
          "SD3 `TextareaProps` are the native `<textarea>` props: `label`, `helpText`, `errorText` and `icon` are gone, check its uses",
        );
      } else kept.push(spec.text());
    }
    if (i === 0)
      for (const name of ["Field", "Input", "Textarea"] as const)
        if (used.has(name) && !sd3.has(name))
          moved.unshift(
            names[name] === name ? name : `${name} as ${names[name]}`,
          );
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
  for (const [from, name] of components)
    warnOtherUses(
      root,
      from,
      `\`${from}\` passed around, it's now \`${COMPONENTS[name].to}\` in a \`Field\`. Migrate manually`,
    );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
