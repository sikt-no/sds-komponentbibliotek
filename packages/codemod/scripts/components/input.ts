import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  type Attr,
  attrsOf,
  condition,
  literal,
  type Node,
  openTag,
  tagsNamed,
  sd3Import,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";
import { FIELD, fieldChildren, nativeOnChange } from "./field.ts";

const FROM = "@sikt/sds-input";

type Sd3Name = "Textarea" | "Input" | "SearchField";

/** SDS components → SD3 component, and the `type` the SDS one set. */
const COMPONENTS: Record<string, { to: Sd3Name; type?: string }> = {
  TextArea: { to: "Textarea" },
  TextInput: { to: "Input", type: "text" },
  EmailInput: { to: "Input", type: "email" },
  NumberInput: { to: "Input", type: "number" },
  PasswordInput: { to: "Input", type: "password" },
  TelInput: { to: "Input", type: "tel" },
  SearchInput: { to: "SearchField" },
  // Its `type` prop decides: `search` → `SearchField`, anything else → `Input`.
  Input: { to: "Input" },
};

/** `expr` inside `{expr}`, or null. */
const expressionOf = (value: Node | null | undefined): Node | null =>
  value?.is("jsx_expression")
    ? (value.children().find((c) => c.isNamed()) ?? null)
    : null;

/**
 * A key of SDS `clearActionProps`/`actionProps` as an expression:
 * from an object literal (`{{ onClick: f }}` → `f`), or `props?.onClick` for any other value.
 */
function actionProp(
  value: Node | null | undefined,
  key: string,
): string | null {
  const expr = expressionOf(value);
  if (!expr) return null;
  if (expr.is("object")) {
    for (const pair of expr.children().filter((c) => c.is("pair"))) {
      const k = pair
        .field("key")
        .text()
        .replace(/^["']|["']$/g, "");
      if (k === key) return pair.field("value").text();
    }
    return null;
  }
  return key.includes("-")
    ? `${expr.text()}?.["${key}"]`
    : `${expr.text()}?.${key}`;
}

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
  // Taken names get an `Sd3` prefix. Names of migrated SDS components, such as `Input`, are free.
  const localOf = (name: string) =>
    sd3.get(name) ??
    (!components.has(name) &&
    rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } })
      ? `Sd3${name}`
      : name);
  const names: Record<Sd3Name | "Field" | "Button", string> = {
    Textarea: localOf("Textarea"),
    Input: localOf("Input"),
    SearchField: localOf("SearchField"),
    Field: localOf("Field"),
    Button: localOf("Button"),
  };
  const used = new Set<Sd3Name | "Field" | "Button">();

  /**
   * SDS `SearchInput` → a plain `<input type="search">` in an SD3 `SearchField`, with a clear button
   * (when it has a `value`, as in SDS) and the search button, in a `Field` for the label and texts.
   * `SearchField` only styles a native input, so the `Field` ids are set on it by hand.
   */
  const search = (
    tag: Node,
    byName: Map<string | null, Attr>,
    label: string,
    help: string,
    error: string,
  ) => {
    used.add("SearchField");
    used.add("Button");
    icons.add("SearchIcon");
    const attrs = [...byName.values()];
    const button = names.Button;
    if (
      tag
        .ancestors()
        .some(
          (a) => /^<form[\s>]/.test(a.text()) || /^<Form[\s>]/.test(a.text()),
        )
    )
      warn(
        where(tag),
        "SD3 `SearchField` renders its own `<form>`, and it's inside a form here. Migrate manually",
      );

    const idAttr = byName.get("id")?.value;
    const wrap = label || help || error || byName.has("className") || idAttr;
    const line = tag.range().start.line + 1;
    // The label, help and error text point at the input through its `id`.
    const needsId = Boolean(label || help || error);
    const id = idAttr ? idAttr.text() : needsId ? `"search-${line}"` : null;
    if (needsId && !idAttr)
      warn(
        where(tag),
        `the label and texts need the search input's \`id\`, added \`id="search-${line}"\`. Use \`useId()\` if the component can render more than once`,
      );
    const idExpr = id?.startsWith("{") ? id.slice(1, -1) : id;
    // The id of a `Field` part, as an expression.
    const ref = (suffix: string) =>
      id?.startsWith("{")
        ? `\`\${${idExpr ?? ""}}-${suffix}\``
        : `"${(idExpr ?? "").slice(1, -1)}-${suffix}"`;
    // An attribute pointing at a part, only while a dynamic text renders it.
    const pointer = (attr: string, key: string, suffix: string) => {
      const v = byName.get(key)?.value;
      if (!v || !id) return [];
      const expr = expressionOf(v);
      if (
        v.is("string") ||
        !expr ||
        expr.is("jsx_element") ||
        expr.is("jsx_self_closing_element")
      )
        return [
          ref(suffix).startsWith('"')
            ? `${attr}=${ref(suffix)}`
            : `${attr}={${ref(suffix)}}`,
        ];
      return [
        `${attr}={${condition(expr.text())} ? ${ref(suffix)} : undefined}`,
      ];
    };
    const errorText = byName.get("errorText")?.value;
    const aria = [
      ...(id ? [`id=${id}`] : []),
      ...pointer("aria-describedby", "helpText", "description"),
      ...pointer("aria-errormessage", "errorText", "validation"),
      ...(error
        ? [
            errorText?.is("string")
              ? "aria-invalid"
              : `aria-invalid={Boolean(${expressionOf(errorText)?.text() ?? ""})}`,
          ]
        : []),
    ];
    const onChange = expressionOf(byName.get("onChange")?.value);
    const onChangeAttr = onChange ? nativeOnChange(onChange) : null;
    const inputAttrs = [
      'type="search"',
      ...aria,
      ...attrs
        .filter(
          (a) =>
            !FIELD.has(a.name ?? "") &&
            !["icon", "type", "clearActionProps", "actionProps"].includes(
              a.name ?? "",
            ),
        )
        .map((a) =>
          a.name === "onChange" && onChangeAttr ? onChangeAttr : a.node.text(),
        ),
    ];

    // Buttons: SDS defaults were `type="button"` and Norwegian labels.
    const buttonAttrs = (key: string, label: string) => {
      const props = byName.get(key)?.value;
      const type = actionProp(props, "type");
      const aria = actionProp(props, "aria-label");
      const onClick = actionProp(props, "onClick");
      const isObject = expressionOf(props)?.is("object");
      return [
        `type={${type ? (isObject ? type : `${type} ?? "button"`) : '"button"'}}`.replace(
          /^type=\{"(\w+)"\}$/,
          'type="$1"',
        ),
        'size="small"',
        'variant="tertiary"',
        ...(key === "clearActionProps" ? ['theme="neutral"'] : []),
        `aria-label={${aria ? (isObject ? aria : `${aria} ?? "${label}"`) : `"${label}"`}}`.replace(
          /^aria-label=\{"([^"]*)"\}$/,
          'aria-label="$1"',
        ),
        ...(onClick ? [`onClick={${onClick}}`] : []),
      ];
    };
    const value = expressionOf(byName.get("value")?.value);
    if (value) icons.add("CloseIcon");
    const clear = value
      ? `{${condition(value.text())} && ${openTag(button, buttonAttrs("clearActionProps", "Tøm søketekst"))}<${button}.Icon><CloseIcon /></${button}.Icon></${button}>}`
      : "";
    const submit = `${openTag(button, buttonAttrs("actionProps", "Søk"))}<${button}.Icon><SearchIcon /></${button}.Icon></${button}>`;
    const searchField = `<${names.SearchField} onSubmit={(event) => event.preventDefault()}>${openTag("input", inputAttrs, true)}${clear}<${names.SearchField}.Divider />${submit}</${names.SearchField}>`;
    if (!wrap) return searchField;
    used.add("Field");
    const fieldAttrs = [
      ...(id ? [`id=${id}`] : []),
      ...attrs.filter((a) => a.name === "className").map((a) => a.node.text()),
    ];
    return `${openTag(names.Field, fieldAttrs)}${label}${help}${error}${searchField}</${names.Field}>`;
  };
  const icons = new Set<string>();

  for (const [from, name] of components)
    for (const tag of tagsNamed(root, from)) {
      const selfClosing = tag.is("jsx_self_closing_element");
      const element = selfClosing ? tag : (tag.parent() ?? tag);
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      const { type } = COMPONENTS[name];
      let sd3Name = COMPONENTS[name].to;
      if (name === "Input") {
        const typeAttr = byName.get("type");
        const typeValue = typeAttr ? literal(typeAttr.value) : "text";
        if (typeValue === "search") sd3Name = "SearchField";
        else if (typeValue === null)
          warn(
            where(tag),
            "dynamic `type`: kept it on SD3 `Input`, but `search` needs `SearchField`. Check it",
          );
      }
      const to = names[sd3Name];
      used.add(sd3Name);
      if (byName.has(null))
        warn(
          where(tag),
          `\`<${from} {...spread}>\` may set \`label\`, \`helpText\`, \`errorText\`, \`icon\` or \`onChange\`, migrate manually`,
        );
      if (byName.has("icon"))
        warn(where(tag), `SD3 \`${sd3Name}\` has no \`icon\`, dropped it`);

      const { label, help, error } = fieldChildren(byName, names.Field);
      if (sd3Name === "SearchField") {
        edits.push(element.replace(search(tag, byName, label, help, error)));
        continue;
      }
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

  // Icons for the search buttons, added to an existing `@sikt/sds-icons` import.
  const iconImport = rootNode
    .findAll({
      rule: {
        kind: "import_statement",
        has: { field: "source", regex: "^.@sikt/sds-icons.$" },
      },
    })
    .map((s) => s.find({ rule: { kind: "named_imports" } }))
    .find(Boolean);
  if (icons.size && iconImport) {
    const have = new Set(
      iconImport
        .findAll({ rule: { kind: "import_specifier" } })
        .map((spec) => spec.field("name")?.text()),
    );
    const missing = [...icons].sort().filter((n) => !have.has(n));
    const last = iconImport
      .findAll({ rule: { kind: "import_specifier" } })
      .at(-1);
    if (missing.length && last)
      edits.push({
        startPos: last.range().end.index,
        endPos: last.range().end.index,
        insertedText: `, ${missing.join(", ")}`,
      });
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
    const values: string[] = [];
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
      } else if (name === "InputProps") {
        moved.push(
          alias === "InputProps"
            ? `${type}InputProps`
            : `${type}InputProps as ${alias}`,
        );
        warn(
          where(spec),
          "SD3 `InputProps` are the native `<input>` props: `label`, `helpText`, `errorText`, `icon` and the `onChange(event, value)` signature are gone, check its uses",
        );
      } else kept.push(spec.text());
    }
    if (i === 0)
      for (const name of [
        "Button",
        "Field",
        "Input",
        "SearchField",
        "Textarea",
      ] as const)
        if (used.has(name) && !sd3.has(name))
          values.unshift(
            names[name] === name ? name : `${name} as ${names[name]}`,
          );
    const lines = [
      (values.length || moved.length) &&
        sd3Import(keyword, quote, values, moved),
      kept.length &&
        `${keyword} { ${kept.join(", ")} } from ${quote}${FROM}${quote};`,
    ].filter(Boolean);
    // The search buttons' icons, unless an `@sikt/sds-icons` import gets them below.
    if (i === 0 && icons.size && !iconImport)
      lines.push(
        `import { ${[...icons].sort().join(", ")} } from ${quote}@sikt/sds-icons${quote};`,
      );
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
