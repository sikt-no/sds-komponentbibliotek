import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  attrsOf,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";
import { FIELD, fieldChildren, nativeOnChange } from "./field.ts";

const FROM = "@sikt/sds-select";

/** The value of an object literal property as JSX attribute value, or null if it isn't a plain one. */
function attrValue(value: Node): string | null {
  if (value.is("string")) return value.text();
  if (
    value.is("number") ||
    value.is("identifier") ||
    value.is("member_expression")
  )
    return `{${value.text()}}`;
  return null;
}

/** `[{ label, value }, { label, options: [...] }]` → `<option>`s and `<optgroup>`s, or null if not all literal. */
function staticOptions(array: Node): string | null {
  const out: string[] = [];
  for (const item of array.children().filter((c) => c.isNamed())) {
    if (!item.is("object")) return null;
    const attrs: string[] = [];
    let label: string | null = null;
    let group: string | null = null;
    for (const pair of item.children().filter((c) => c.isNamed())) {
      if (!pair.is("pair")) return null;
      const key = pair
        .field("key")
        .text()
        .replace(/^["']|["']$/g, "");
      const value = pair.field("value");
      if (key === "options") {
        if (!value.is("array")) return null;
        group = staticOptions(value);
        if (group === null) return null;
        continue;
      }
      const v = attrValue(value);
      if (v === null) return null;
      if (key === "label") label = v;
      else attrs.push(`${key}=${v}`);
    }
    const labelChild = label?.startsWith("{") ? label : label?.slice(1, -1);
    if (group !== null)
      out.push(
        `<optgroup${label ? ` label=${label}` : ""}${attrs.map((a) => ` ${a}`).join("")}>${group}</optgroup>`,
      );
    else out.push(`${openTag("option", attrs)}${labelChild ?? ""}</option>`);
  }
  return out.join("");
}

/**
 * SDS `<Select label helpText errorText options onChange={(event, value) => …} />` →
 * `<Field><Field.Label /><Field.Description /><Field.ValidationMessage /><Select>{options}</Select></Field>`.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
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
  const isTaken = (name: string) =>
    rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } }) !==
    null;
  const field = sd3.get("Field") ?? (isTaken("Field") ? "Sd3Field" : "Field");
  const state = { needField: false };

  // SDS local name of Select, and the SD3 local name.
  let from: string | null = null;
  let to = "Select";
  const imports: {
    statement: Node;
    keyword: string;
    quote: string;
    specs: string[];
  }[] = [];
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
    const specs: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text();
      const alias = spec.field("alias")?.text();
      if (name === "Select") {
        from = alias ?? name;
        to = alias ?? "Select";
        specs.push(spec.text());
      } else {
        specs.push(spec.text());
        if (name === "SelectProps")
          warn(
            where(spec),
            "SD3 `SelectProps` are the native `<select>` props: `label`, `helpText`, `errorText` and `options` are gone, check its uses",
          );
      }
    }
    imports.push({
      statement,
      keyword: /^import\s+type\b/.test(statement.text())
        ? "import type"
        : "import",
      quote: statement.field("source")?.text()[0] ?? '"',
      specs,
    });
  }

  if (from)
    for (const tag of tagsNamed(root, from)) {
      const selfClosing = tag.is("jsx_self_closing_element");
      const element = selfClosing ? tag : (tag.parent() ?? tag);
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      if (byName.has(null))
        warn(
          where(tag),
          `\`<${from} {...spread}>\` may set \`label\`, \`helpText\`, \`errorText\`, \`options\` or \`onChange\`, migrate manually`,
        );
      if (byName.has("size"))
        warn(
          where(tag),
          "SD3 `Select` has no native `size`, its `size` is large, medium or small. Migrate manually",
        );

      const value = (key: string) => byName.get(key)?.value ?? null;
      const { label, help, error } = fieldChildren(byName, field);

      // Options as children.
      const optionsValue = value("options");
      const optionsExpr = optionsValue?.is("jsx_expression")
        ? optionsValue.children().find((c) => c.isNamed())
        : null;
      let options = "";
      if (optionsExpr?.is("array")) options = staticOptions(optionsExpr) ?? "";
      if (optionsExpr && !options) {
        warn(
          where(tag),
          "`options` mapped to `<option>`s, render option groups (`{ label, options }`) as `<optgroup>` manually",
        );
        options = `{${optionsExpr.text()}.map(({ label, ...option }) => <option key={String(option.value ?? label)} {...option}>{label}</option>)}`;
      }

      // `onChange(event, value)` → native `onChange(event)`.
      const onChange = value("onChange");
      const handler = onChange?.is("jsx_expression")
        ? onChange.children().find((c) => c.isNamed())
        : null;
      const onChangeAttr = handler ? nativeOnChange(handler) : null;

      const fieldAttrs = ["className", "id"]
        .map((k) => byName.get(k)?.node.text())
        .filter(Boolean) as string[];
      const selectAttrs = attrs
        .filter((a) => !FIELD.has(a.name ?? "") && a.name !== "options")
        .map((a) =>
          a.name === "onChange" && onChangeAttr ? onChangeAttr : a.node.text(),
        );
      const select = options
        ? `${openTag(to, selectAttrs)}${options}</${to}>`
        : openTag(to, selectAttrs, true);
      const wrap = label || help || error || fieldAttrs.length;
      if (wrap) state.needField = true;
      edits.push(
        element.replace(
          wrap
            ? `${openTag(field, fieldAttrs)}${label}${help}${error}${select}</${field}>`
            : select,
        ),
      );
    }

  // Imports: `Select` (and `Field`) from SD3, `SelectProps` too.
  imports.forEach(({ statement, keyword, quote, specs }, i) => {
    const names = [
      ...specs,
      ...(i === 0 && state.needField && !sd3.has("Field")
        ? [field === "Field" ? "Field" : `Field as ${field}`]
        : []),
    ];
    edits.push(
      statement.replace(
        `${keyword} { ${names.join(", ")} } from ${quote}${TO}${quote};`,
      ),
    );
  });
  if (from)
    warnOtherUses(
      root,
      from,
      `\`${from}\` passed around, its props changed. Migrate manually`,
    );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
