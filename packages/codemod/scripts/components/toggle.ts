import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  asyncOf,
  literal,
  type Node,
  openTag,
  quoteAttr,
  removeStylesheetImports,
  tagsNamed,
  sd3Import,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-toggle";

/** SDS prop types → SD3 type, imported under the SDS name. */
const TYPES: Record<string, string> = {
  ToggleSwitchProps: "ToggleProps",
  ToggleSegmentProps: "ToggleGroupProps",
  ToggleSegmentOptionProps: "ToggleGroupItemProps",
};

/** SDS `ToggleSegment` props with no SD3 `ToggleGroup` equivalent. */
const SEGMENT_DROPPED = new Set([
  "variant",
  "orientation",
  "name",
  "helpText",
  "errorText",
]);

/** `expr` inside `{expr}`, or null. */
const expressionOf = (value: Node | null): Node | null =>
  value?.is("jsx_expression")
    ? (value.children().find((c) => c.isNamed()) ?? null)
    : null;

/** The parameters of an arrow or function expression, or null. */
const paramsOf = (fn: Node): Node[] | null => {
  if (!fn.is("arrow_function") && !fn.is("function_expression")) return null;
  const params = fn.field("parameters") as Node | null;
  if (!params) {
    const single = fn.field("parameter") as Node | null;
    return single ? [single] : null;
  }
  return params
    .children()
    .filter((c) => c.isNamed())
    .map((p) =>
      p.is("required_parameter")
        ? ((p.field("pattern") as Node | null) ?? p)
        : p,
    );
};

/**
 * SDS option `onChange(event, value)` as SD3 group `onChange(value)`, or null:
 * only an inline `(event, value) => …` that doesn't use `event`.
 */
function groupOnChange(handler: Node): string | null {
  const params = paramsOf(handler);
  if (params?.length !== 2 || !params[0].is("identifier")) return null;
  const body = handler
    .children()
    .filter((c) => c.isNamed())
    .at(-1);
  if (!body) return null;
  if (
    body.find({ rule: { kind: "identifier", regex: `^${params[0].text()}$` } })
  )
    return null;
  return `${asyncOf(handler)}(${params[1].text()}) => ${body.text()}`;
}

/**
 * `<ToggleSwitch label checked onChange />` → `<Toggle checked onChange>label</Toggle>`.
 * `<ToggleSegment legend><ToggleSegmentOption value label checked={x === value} onChange={(e, v) => …} /></ToggleSegment>`
 * → `<ToggleGroup aria-label value={x} onChange={(v) => …}><ToggleGroup.Item value>label</ToggleGroup.Item></ToggleGroup>`.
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
  const sds = rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  });
  // SDS component name → local name.
  const local = new Map<string, string>();
  for (const statement of sds)
    for (const spec of statement.findAll({
      rule: { kind: "import_specifier" },
    }))
      local.set(
        spec.field("name")?.text() ?? "",
        (spec.field("alias") ?? spec.field("name"))?.text() ?? "",
      );
  const switchName = local.get("ToggleSwitch");
  const segmentName = local.get("ToggleSegment");
  const optionName = local.get("ToggleSegmentOption");

  /** A ToggleSegment migration plan, or a reason it can't be migrated. */
  const planSegment = (tag: Node) => {
    const attrs = attrsOf(tag);
    const byName = new Map(attrs.map((a) => [a.name, a]));
    if (byName.has(null)) return { reason: "`{...spread}` may set SDS props" };
    const legend = byName.get("legend");
    const legendText = legend ? literal(legend.value) : null;
    if (legend && legendText === null)
      return {
        reason:
          "`legend` isn't a string: SD3 `ToggleGroup` needs a string `aria-label`",
      };
    const element = tag.is("jsx_self_closing_element") ? tag : tag.parent();
    const options =
      optionName && element
        ? tagsNamed(root, optionName).filter(
            (o) =>
              element.range().start.index <= o.range().start.index &&
              o.range().end.index <= element.range().end.index,
          )
        : [];
    if (!options.length)
      return { reason: "no `ToggleSegmentOption` children found" };
    const states: string[] = [];
    const handlers = new Set<string>();
    for (const option of options) {
      const o = new Map(attrsOf(option).map((a) => [a.name, a]));
      if (o.has(null))
        return { reason: "a `ToggleSegmentOption` has `{...spread}` props" };
      const value = o.get("value")?.value;
      const checked = expressionOf(o.get("checked")?.value ?? null);
      if (!value || !checked?.is("binary_expression"))
        return { reason: "an option's `checked` isn't `selected === value`" };
      const left = checked.field("left");
      const right = checked.field("right");
      const op = checked.field("operator").text();
      const valueText = value.is("string")
        ? value.text()
        : (expressionOf(value)?.text() ?? "");
      const sameValue = (n: Node) =>
        n.text() === valueText ||
        (n.is("string") &&
          value.is("string") &&
          n.text().slice(1, -1) === valueText.slice(1, -1));
      if (op !== "===" && op !== "==")
        return { reason: "an option's `checked` isn't `selected === value`" };
      const state = sameValue(right) ? left : sameValue(left) ? right : null;
      if (!state)
        return { reason: "an option's `checked` isn't `selected === value`" };
      states.push(state.text());
      const handler = expressionOf(o.get("onChange")?.value ?? null);
      if (!handler) return { reason: "an option has no inline `onChange`" };
      handlers.add(handler.text());
    }
    if (new Set(states).size !== 1)
      return {
        reason: "the options compare `checked` against different values",
      };
    if (handlers.size !== 1)
      return { reason: "the options have different `onChange` handlers" };
    const handlerNode = expressionOf(
      new Map(attrsOf(options[0]).map((a) => [a.name, a])).get("onChange")
        ?.value ?? null,
    );
    const onChange = handlerNode ? groupOnChange(handlerNode) : null;
    if (!onChange)
      return {
        reason:
          "`onChange` isn't an inline `(event, value) => …` that ignores `event`",
      };
    return { attrs, byName, legendText, options, state: states[0], onChange };
  };

  const segmentTags = segmentName ? tagsNamed(root, segmentName) : [];
  const plans = segmentTags.map((tag) => ({ tag, plan: planSegment(tag) }));
  const segmentLeft = plans.some(({ plan }) => "reason" in plan);
  // By position: ast-grep returns new node objects on each search.
  const migratedOptions = new Set(
    plans.flatMap(({ plan }) =>
      "options" in plan ? plan.options.map((o) => o.range().start.index) : [],
    ),
  );
  const optionLeft = optionName
    ? tagsNamed(root, optionName).some(
        (o) => !migratedOptions.has(o.range().start.index),
      )
    : false;

  const localOf = (name: string, sdsName: string | undefined, left: boolean) =>
    sd3.get(name) ??
    ((left && sdsName === name) ||
    (sdsName !== name &&
      rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } }))
      ? `Sd3${name}`
      : name);
  const toggle = localOf("Toggle", switchName, false);
  const group = localOf("ToggleGroup", segmentName, segmentLeft);
  const used = new Set<string>();

  // ToggleSwitch → Toggle.
  if (switchName)
    for (const tag of tagsNamed(root, switchName)) {
      used.add("Toggle");
      const selfClosing = tag.is("jsx_self_closing_element");
      const element = selfClosing ? tag : (tag.parent() ?? tag);
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      if (byName.has(null))
        warn(
          where(tag),
          `\`<${switchName} {...spread}>\` may set \`label\`, \`labelFirst\` or \`showIcons\`, migrate manually`,
        );
      const label = byName.get("label")?.value;
      const labelFirst = byName.get("labelFirst");
      const position = !label
        ? []
        : !labelFirst
          ? ['labelPosition="right"']
          : literal(labelFirst.value) === "true"
            ? []
            : literal(labelFirst.value) !== null
              ? ['labelPosition="right"']
              : [
                  `labelPosition={${expressionOf(labelFirst.value)?.text() ?? "false"} ? "left" : "right"}`,
                ];
      // SDS made a switch without `onChange` read-only.
      const readOnly =
        byName.has("checked") &&
        !byName.has("onChange") &&
        !byName.has("readOnly")
          ? ["readOnly"]
          : [];
      const next = [
        ...attrs
          .filter(
            (a) => !["label", "labelFirst", "showIcons"].includes(a.name ?? ""),
          )
          .map((a) => a.node.text()),
        ...position,
        ...readOnly,
      ];
      edits.push(
        element.replace(
          label
            ? `${openTag(toggle, next)}${asChild(label)}</${toggle}>`
            : openTag(toggle, next, true),
        ),
      );
    }

  // ToggleSegment → ToggleGroup.
  for (const { tag, plan } of plans) {
    if ("reason" in plan) {
      warn(
        where(tag),
        `${plan.reason ?? ""}, migrate \`<${segmentName ?? ""}>\` to \`ToggleGroup\` manually`,
      );
      continue;
    }
    used.add("ToggleGroup");
    const dropped = plan.attrs.filter((a) => SEGMENT_DROPPED.has(a.name ?? ""));
    if (dropped.length)
      warn(
        where(tag),
        `SD3 \`ToggleGroup\` has no ${dropped.map((a) => `\`${a.name ?? ""}\``).join(", ")}, dropped`,
      );
    if (plan.attrs.some((a) => a.name === "ref"))
      warn(
        where(tag),
        "`ref` pointed to the SDS `<fieldset>`, on SD3 `ToggleGroup` it's a `<div>` and replaces the group's own ref, which breaks arrow-key navigation. Migrate manually",
      );
    if (plan.legendText !== null)
      warn(
        where(tag),
        "the `legend` became `aria-label`: SD3 `ToggleGroup` has no visible legend",
      );
    const next = [
      ...(plan.legendText !== null
        ? [quoteAttr("aria-label", plan.legendText)]
        : []),
      `value={${plan.state}}`,
      `onChange={${plan.onChange}}`,
      ...plan.attrs
        .filter(
          (a) => a.name !== "legend" && !SEGMENT_DROPPED.has(a.name ?? ""),
        )
        .map((a) => a.node.text()),
    ];
    edits.push(tag.replace(openTag(group, next)));
    const close = tag.parent()?.field("close_tag");
    if (close) edits.push(close.replace(`</${group}>`));
    for (const option of plan.options) {
      const o = attrsOf(option);
      if (o.some((a) => a.name === "ref"))
        warn(
          where(option),
          "`ref` pointed to the SDS `<input>`, on SD3 `ToggleGroup.Item` it's a `<button>`. Check its uses",
        );
      const label = o.find((a) => a.name === "label")?.value;
      const value = o.find((a) => a.name === "value")?.value;
      const valueAttr = value?.is("string")
        ? `value=${value.text()}`
        : `value={String(${expressionOf(value ?? null)?.text() ?? ""})}`;
      const rest = o
        .filter(
          (a) =>
            !["value", "label", "checked", "onChange"].includes(a.name ?? ""),
        )
        .map((a) => a.node.text());
      const element = option.is("jsx_self_closing_element")
        ? option
        : (option.parent() ?? option);
      edits.push(
        element.replace(
          `${openTag(`${group}.Item`, [valueAttr, ...rest])}${label ? asChild(label) : ""}</${group}.Item>`,
        ),
      );
    }
  }
  if (optionLeft && optionName)
    for (const option of tagsNamed(root, optionName))
      if (!migratedOptions.has(option.range().start.index))
        warn(
          where(option),
          `\`<${optionName}>\` is now \`ToggleGroup.Item\`, migrate manually`,
        );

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
    const kept: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      const alias = spec.field("alias")?.text() ?? name;
      const type = spec.text().startsWith("type ") ? "type " : "";
      const keep =
        (name === "ToggleSegment" && segmentLeft) ||
        (name === "ToggleSegmentOption" && optionLeft);
      if (name in TYPES) {
        moved.push(`${type}${TYPES[name]} as ${alias}`);
        if (name !== "ToggleSwitchProps")
          warn(
            where(spec),
            `SD3 \`${TYPES[name]}\` has a different API than \`${name}\`, check its uses`,
          );
      } else if (keep) kept.push(spec.text());
    }
    if (i === 0)
      for (const [name, localName] of [
        ["Toggle", toggle],
        ["ToggleGroup", group],
      ])
        if (used.has(name) && !sd3.has(name))
          values.unshift(localName === name ? name : `${name} as ${localName}`);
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

  for (const name of [switchName, segmentName, optionName])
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
