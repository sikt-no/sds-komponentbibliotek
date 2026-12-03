import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  condition,
  literal,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  sd3Import,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";
import { nativeOnChange } from "./field.ts";

const FROM = "@sikt/sds-radio";

/** SDS prop types → SD3 type, imported under the SDS name. */
const TYPES: Record<string, string> = {
  RadioInputProps: "RadioProps",
  RadioFieldsetProps: "FieldsetProps",
};

/** `expr` inside `{expr}`, or null. */
const expressionOf = (value: Node | null | undefined): Node | null =>
  value?.is("jsx_expression")
    ? (value.children().find((c) => c.isNamed()) ?? null)
    : null;

/** `error` as `aria-invalid`: `error` → `aria-invalid`, `error={x}` → `aria-invalid={x}`, `false` → nothing. */
const ariaInvalid = (value: Node | null): string[] => {
  const lit = literal(value);
  const expr = expressionOf(value)?.text();
  if (lit === "true" || expr === "true") return ["aria-invalid"];
  if (lit !== null || expr === "false" || !expr) return [];
  return [`aria-invalid={${expr}}`];
};

/**
 * SDS `RadioFieldset` passed `name`, `value` and `onChange` to its `RadioInput`s through context.
 * SD3 `Fieldset` and `Radio` are native, so each `Radio` gets them:
 * `<Fieldset><Fieldset.Legend /><Fieldset.Content><Radio name value checked={value === "a"} onChange>…</Radio></Fieldset.Content></Fieldset>`.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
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
  const localOf = (name: string) =>
    sd3.get(name) ??
    (rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } })
      ? `Sd3${name}`
      : name);
  const radio = localOf("Radio");
  const fieldset = localOf("Fieldset");
  const used = new Set<string>();

  const sds = rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  });
  const local = new Map<string, string>();
  for (const statement of sds)
    for (const spec of statement.findAll({
      rule: { kind: "import_specifier" },
    }))
      local.set(
        spec.field("name")?.text() ?? "",
        (spec.field("alias") ?? spec.field("name"))?.text() ?? "",
      );
  const inputName = local.get("RadioInput");
  const fieldsetName = local.get("RadioFieldset");

  // Fieldset props each radio inside it gets, by the radio's position.
  const inherited = new Map<number, string[]>();

  if (fieldsetName)
    for (const open of tagsNamed(root, fieldsetName)) {
      used.add("Fieldset");
      const element = open.is("jsx_self_closing_element")
        ? open
        : (open.parent() ?? open);
      const attrs = attrsOf(open);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      if (byName.has(null))
        warn(
          where(open),
          `\`<${fieldsetName} {...spread}>\` may set \`name\`, \`value\`, \`onChange\` or \`errorText\`, which the radios need. Migrate manually`,
        );

      // What SDS passed to the radios through context.
      const line = open.range().start.line + 1;
      const name = byName.get("name")?.node.text() ?? `name="radio-${line}"`;
      if (!byName.has("name"))
        warn(
          where(open),
          `SD3 radios need a shared \`name\`, added \`name="radio-${line}"\`. Use \`useId()\` if the component can render more than once`,
        );
      const value = byName.get("value")?.value;
      const valueExpr = value
        ? value.is("string")
          ? value.text()
          : (expressionOf(value)?.text() ?? "")
        : null;
      const onChange = byName.get("onChange")?.node.text();
      const errorText = byName.get("errorText")?.value;
      const invalid = errorText
        ? errorText.is("string")
          ? ["aria-invalid"]
          : [`aria-invalid={Boolean(${expressionOf(errorText)?.text() ?? ""})}`]
        : [];
      const radios = inputName
        ? tagsNamed(root, inputName).filter(
            (r) =>
              element.range().start.index <= r.range().start.index &&
              r.range().end.index <= element.range().end.index,
          )
        : [];
      for (const r of radios) {
        const radioValue = attrsOf(r).find((a) => a.name === "value")?.value;
        const radioValueText = radioValue
          ? radioValue.is("string")
            ? radioValue.text()
            : (expressionOf(radioValue)?.text() ?? "")
          : null;
        inherited.set(r.range().start.index, [
          name,
          ...(valueExpr !== null && radioValueText !== null
            ? [`checked={${valueExpr} === ${radioValueText}}`]
            : []),
          ...(onChange ? [onChange] : []),
          ...invalid,
        ]);
      }

      // Legend, help and error text become children, the radios go in `Fieldset.Content`.
      const child = (key: string, part: string, always: boolean) => {
        const v = byName.get(key)?.value;
        if (!v) return "";
        const content = asChild(v);
        const inner = `<${fieldset}.${part}>${content}</${fieldset}.${part}>`;
        return always || v.is("string") || !content.startsWith("{")
          ? inner
          : `{${condition(content.slice(1, -1))} && ${inner}}`;
      };
      const head = [
        child("legend", "Legend", true),
        child("helpText", "Description", false),
        child("errorText", "ValidationMessage", false),
      ].join("");
      const next = attrs
        .filter(
          (a) =>
            ![
              "legend",
              "helpText",
              "errorText",
              "name",
              "value",
              "onChange",
            ].includes(a.name ?? ""),
        )
        .map((a) => a.node.text());
      if (open.is("jsx_self_closing_element"))
        edits.push(
          open.replace(`${openTag(fieldset, next)}${head}</${fieldset}>`),
        );
      else {
        edits.push(
          open.replace(
            `${openTag(fieldset, next)}${head}<${fieldset}.Content>`,
          ),
        );
        const close = element.field("close_tag");
        if (close)
          edits.push(close.replace(`</${fieldset}.Content></${fieldset}>`));
      }
    }

  if (inputName)
    for (const tag of tagsNamed(root, inputName)) {
      used.add("Radio");
      const selfClosing = tag.is("jsx_self_closing_element");
      const element = selfClosing ? tag : (tag.parent() ?? tag);
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      if (byName.has(null))
        warn(
          where(tag),
          `\`<${inputName} {...spread}>\` may set \`label\`, \`error\` or \`onChange\`, migrate manually`,
        );
      const fromFieldset = inherited.get(tag.range().start.index) ?? [];
      const own = attrs.flatMap((a) => {
        if (a.name === "label") return [];
        if (a.name === "error") return ariaInvalid(a.value);
        if (a.name === "onChange") {
          const handler = expressionOf(a.value);
          return [(handler && nativeOnChange(handler)) ?? a.node.text()];
        }
        return [a.node.text()];
      });
      // The radio's own props win, as in SDS.
      const names = new Set(own.map((o) => o.split(/[={]/)[0]));
      const next = [
        ...fromFieldset.filter((f) => !names.has(f.split(/[={]/)[0])),
        ...own,
      ];
      const label = byName.get("label")?.value;
      if (!label)
        warn(
          where(tag),
          "SD3 `Radio` takes its label as children and requires one, add it manually",
        );
      edits.push(
        element.replace(
          label
            ? `${openTag(radio, next)}${asChild(label)}</${radio}>`
            : openTag(radio, next, true),
        ),
      );
    }

  // Imports.
  sds.forEach((statement, i) => {
    const named = statement.find({ rule: { kind: "named_imports" } });
    if (!named) {
      warn(
        where(statement),
        `default or namespace import of ${FROM}, migrate manually`,
      );
      return;
    }
    const quote = statement.field("source")?.text()[0] ?? '"';
    const keyword = /^import\s+type\b/.test(statement.text())
      ? "import type"
      : "import";
    const moved: string[] = [];
    const values: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      const alias = spec.field("alias")?.text() ?? name;
      const type = spec.text().startsWith("type ") ? "type " : "";
      if (name in TYPES) {
        moved.push(`${type}${TYPES[name]} as ${alias}`);
        warn(
          where(spec),
          `SD3 \`${TYPES[name]}\` has a different API than \`${name}\`, check its uses`,
        );
      }
    }
    if (i === 0)
      for (const [name, localName] of [
        ["Fieldset", fieldset],
        ["Radio", radio],
      ])
        if (used.has(name) && !sd3.has(name))
          values.unshift(localName === name ? name : `${name} as ${localName}`);
    if (values.length || moved.length)
      edits.push(statement.replace(sd3Import(keyword, quote, values, moved)));
    else {
      const { start, end } = statement.range();
      edits.push({
        startPos: start.index,
        endPos: end.index + (text[end.index] === "\n" ? 1 : 0),
        insertedText: "",
      });
    }
  });

  for (const name of [inputName, fieldsetName])
    if (name)
      warnOtherUses(
        root,
        name,
        `\`${name}\` passed around, its props changed. Migrate manually`,
      );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
