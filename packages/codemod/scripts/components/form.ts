import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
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

const FROM = "@sikt/sds-form";

/** SDS components → SD3 component. */
const COMPONENTS: Record<string, string> = {
  FormField: "Field",
  Fieldset: "Fieldset",
  HelpText: "InlineMessage",
  Label: "Label",
};

/** SDS prop types → SD3 type, imported under the SDS name. */
const TYPES: Record<string, string> = {
  FormFieldProps: "FieldProps",
  FieldsetProps: "FieldsetProps",
  HelpTextProps: "InlineMessageProps",
  LabelProps: "LabelProps",
};

/** `expr` inside `{expr}`, or null. */
const expressionOf = (value: Node | null | undefined): Node | null =>
  value?.is("jsx_expression")
    ? (value.children().find((c) => c.isNamed()) ?? null)
    : null;

/** `error`, `error={true}` → "true", `error={false}` → "false", `error={x}` → "x", none → null. */
const flag = (value: Node | null | undefined, present: boolean) => {
  if (!present) return null;
  const lit = literal(value ?? null);
  if (lit !== null) return lit === "true" ? "true" : "false";
  return expressionOf(value)?.text() ?? null;
};

/**
 * `FormField` → `Field`, `Fieldset` → SD3 `Fieldset` with `Fieldset.Content`, `HelpText` → `InlineMessage`,
 * `Label` → `<Label asChild><label htmlFor>…</label></Label>`. Labels, help and error texts become subcomponents.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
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
  // SDS local name → SDS name.
  const local = new Map<string, string>();
  for (const statement of sds)
    for (const spec of statement.findAll({
      rule: { kind: "import_specifier" },
    }))
      local.set(
        (spec.field("alias") ?? spec.field("name"))?.text() ?? "",
        spec.field("name")?.text() ?? "",
      );
  const sdsLocals = new Set(local.keys());
  // SD3 names: reuse an SD3 import, take the name an SDS import frees, or prefix a taken one.
  const localOf = (name: string) =>
    sd3.get(name) ??
    (!sdsLocals.has(name) &&
    rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } })
      ? `Sd3${name}`
      : name);
  const names = Object.fromEntries(
    Object.values(COMPONENTS).map((n) => [n, localOf(n)]),
  );
  const used = new Set<string>();

  const text = rootNode.text();
  const edits: Edit[] = removeStylesheetImports(root, FROM);

  /**
   * A prop value as children, like `asChild`, with the edits already made inside it. Inner elements are
   * migrated first, so `<FormField postLabelSlot={<HelpText>…}>` copies the migrated `HelpText`.
   */
  const edited = (value: Node) => {
    const inner = value.is("jsx_expression")
      ? value.children().find((c) => c.isNamed())
      : null;
    const node =
      inner?.is("jsx_element") || inner?.is("jsx_self_closing_element")
        ? inner
        : value;
    const { start, end } = node.range();
    const inside = edits
      .filter((e) => e.startPos >= start.index && e.endPos <= end.index)
      .sort((x, y) => y.startPos - x.startPos);
    let result = node.text();
    for (const e of inside) {
      result =
        result.slice(0, e.startPos - start.index) +
        e.insertedText +
        result.slice(e.endPos - start.index);
      edits.splice(edits.indexOf(e), 1);
    }
    return value.is("string") ? result.slice(1, -1) : result;
  };
  /** A text prop as a subcomponent, rendered only when set if it's an expression. */
  const part = (
    value: Node | null | undefined,
    tag: string,
    always = false,
  ) => {
    if (!value) return "";
    const content = edited(value);
    const inner = `<${tag}>${content}</${tag}>`;
    return always || value.is("string") || !content.startsWith("{")
      ? inner
      : `{${condition(content.slice(1, -1))} && ${inner}}`;
  };
  /** Replaces the tags of an element, keeping its children as they are. */
  const wrap = (tag: Node, open: string, close: string) => {
    if (tag.is("jsx_self_closing_element")) {
      edits.push(tag.replace(open + close));
      return;
    }
    edits.push(tag.replace(open));
    const closeTag = tag.parent()?.field("close_tag");
    if (closeTag) edits.push(closeTag.replace(close));
  };

  const migrated = [...local].filter(([, name]) => name in COMPONENTS);
  // Deepest first, so outer elements copy migrated inner ones.
  const tags = migrated
    .flatMap(([from, name]) =>
      tagsNamed(root, from).map((tag) => ({ from, name, tag })),
    )
    .sort((x, y) => y.tag.ancestors().length - x.tag.ancestors().length);
  for (const { from, name, tag } of tags) {
    const to = names[COMPONENTS[name]];
    used.add(COMPONENTS[name]);
    const attrs = attrsOf(tag);
    const byName = new Map(attrs.map((a) => [a.name, a]));
    const value = (key: string) => byName.get(key)?.value;
    if (byName.has(null))
      warn(
        where(tag),
        `\`<${from} {...spread}>\` may set SDS props, migrate manually`,
      );
    const rest = (...skip: string[]) =>
      attrs
        .filter((a) => !skip.includes(a.name ?? ""))
        .map((a) => a.node.text());

    if (name === "FormField") {
      const htmlFor = byName.get("htmlFor");
      if (byName.has("helpTextId") || byName.has("errorTextId"))
        warn(
          where(tag),
          "SD3 `Field` sets the help and error text ids itself, `${id}-description` and `${id}-validation`. Update `aria-describedby` and `aria-errormessage` on the control",
        );
      const slot = value("postLabelSlot");
      const head = [
        part(value("label"), `${to}.Label`, true),
        slot ? edited(slot) : "",
        part(value("helpText"), `${to}.Description`),
        part(value("errorText"), `${to}.ValidationMessage`),
      ].join("");
      const next = [
        ...(htmlFor ? [htmlFor.node.text().replace(/^htmlFor/, "id")] : []),
        ...rest(
          "label",
          "postLabelSlot",
          "helpText",
          "helpTextId",
          "errorText",
          "errorTextId",
          "htmlFor",
        ),
      ];
      wrap(tag, openTag(to, next) + head, `</${to}>`);
    } else if (name === "Fieldset") {
      if (byName.has("name"))
        warn(
          where(tag),
          "SDS `Fieldset` passed `name` to its checkboxes, SD3 `Fieldset` doesn't. Set `name` on each control",
        );
      const head = [
        part(value("legend"), `${to}.Legend`, true),
        part(value("helpText"), `${to}.Description`),
        part(value("errorText"), `${to}.ValidationMessage`),
      ].join("");
      wrap(
        tag,
        `${openTag(to, rest("legend", "helpText", "errorText"))}${head}<${to}.Content>`,
        `</${to}.Content></${to}>`,
      );
    } else if (name === "HelpText") {
      const error = flag(value("error"), byName.has("error"));
      const variant =
        error === null || error === "false"
          ? 'variant="info"'
          : error === "true"
            ? 'variant="critical"'
            : `variant={${error} ? "critical" : "info"}`;
      wrap(tag, openTag(to, [variant, ...rest("error")]), `</${to}>`);
    } else {
      // Label: SD3 `Label` is a typography style, `asChild` keeps the `<label htmlFor>`.
      if (
        flag(value("error"), byName.has("error")) !== null &&
        flag(value("error"), byName.has("error")) !== "false"
      )
        warn(where(tag), "SD3 `Label` has no `error` style, dropped `error`");
      const labelText = value("text");
      wrap(
        tag,
        `<${to} asChild>${openTag("label", rest("text", "error"))}${labelText ? edited(labelText) : ""}`,
        `</label></${to}>`,
      );
    }
  }
  for (const [from, name] of migrated)
    warnOtherUses(
      root,
      from,
      `\`${from}\` passed around, it's now \`${COMPONENTS[name]}\` with other props. Migrate manually`,
    );

  // Imports.
  rootNode
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: `^.${FROM}.$` },
      },
    })
    .forEach((statement, i) => {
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
      const kept: string[] = [];
      for (const spec of named.findAll({
        rule: { kind: "import_specifier" },
      })) {
        const name = spec.field("name")?.text() ?? "";
        const alias = spec.field("alias")?.text() ?? name;
        const type = spec.text().startsWith("type ") ? "type " : "";
        if (name in COMPONENTS) continue;
        if (name in TYPES) {
          moved.push(
            TYPES[name] === alias
              ? type + alias
              : `${type}${TYPES[name]} as ${alias}`,
          );
          warn(
            where(spec),
            `SD3 \`${TYPES[name]}\` has a different API than \`${name}\`, check its uses`,
          );
        } else {
          kept.push(spec.text());
          warn(
            where(spec),
            `\`${name}\` has no SD3 equivalent, migrate manually`,
          );
        }
      }
      if (i === 0)
        for (const name of [...used].sort().reverse())
          if (!sd3.has(name))
            values.unshift(
              names[name] === name ? name : `${name} as ${names[name]}`,
            );
      const lines = [
        (values.length || moved.length) &&
          sd3Import(keyword, quote, values, moved),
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

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
