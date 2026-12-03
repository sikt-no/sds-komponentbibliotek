import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  asyncOf,
  childrenOf,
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

const FROM = "@sikt/sds-tabs";

/** SDS prop types → SD3 type, imported under the SDS name. */
const TYPES: Record<string, string> = {
  TabsProps: "TabsProps",
  TabListProps: "TabsListProps",
  TabProps: "TabsTabProps",
  TabPanelProps: "TabsPanelProps",
};

/** `expr` inside `{expr}`, or null. */
const expressionOf = (value: Node | null): Node | null =>
  value?.is("jsx_expression")
    ? (value.children().find((c) => c.isNamed()) ?? null)
    : null;

/** Opening (or self-closing) tag of a JSX element node. */
const openingOf = (element: Node): Node | null =>
  element.is("jsx_element")
    ? element.field("open_tag")
    : element.is("jsx_self_closing_element")
      ? element
      : null;

const nameOf = (element: Node) => {
  const name: Node | null | undefined = openingOf(element)?.field("name");
  return name?.text();
};

/** Children that matter: JSX elements and expressions, not whitespace. */
const meaningful = (element: Node) =>
  element.is("jsx_element")
    ? childrenOf(element).filter(
        (c) => !(c.is("jsx_text") && c.text().trim() === ""),
      )
    : [];

/** The parameters of an arrow or function expression. */
const paramsOf = (fn: Node): Node[] => {
  const params: Node | null = fn.field("parameters");
  if (!params) {
    const single: Node | null = fn.field("parameter");
    return single ? [single] : [];
  }
  return params.children().filter((c) => c.isNamed());
};

/**
 * Items in a container: static `<Name>` elements, or one `{list.map((x, i) => <Name />)}`.
 * Null if they're anything else, since SDS numbered them by position.
 */
type Items =
  | { kind: "static"; elements: Node[] }
  | { kind: "map"; element: Node; fn: Node };
function itemsOf(children: Node[], name: string): Items | null {
  if (children.every((c) => nameOf(c) === name))
    return { kind: "static", elements: children };
  if (children.length !== 1) return null;
  const call = expressionOf(children[0]);
  if (!call?.is("call_expression")) return null;
  const callee = call.field("function") as Node | null;
  if (
    !callee?.is("member_expression") ||
    callee.field("property").text() !== "map"
  )
    return null;
  const fn = (call.field("arguments") as Node | null)
    ?.children()
    .find((c) => c.isNamed());
  if (!fn?.is("arrow_function") || paramsOf(fn).length > 2) return null;
  let body: Node | null = fn.field("body");
  while (body?.is("parenthesized_expression"))
    body = body.children().find((c) => c.isNamed()) ?? null;
  if (!body || nameOf(body) !== name) return null;
  return { kind: "map", element: body, fn };
}

/**
 * SDS `Tabs` numbers tabs and panels by position, SD3 `Tabs` matches them by `value`.
 * Tabs and panels get `value="0"`, `value="1"`… (or `String(index)` in a `.map()`),
 * `defaultIndex`/`controlledIndex`/`onValueChange` convert between numbers and those strings.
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
  const local = new Map<string, string>();
  for (const statement of sds)
    for (const spec of statement.findAll({
      rule: { kind: "import_specifier" },
    }))
      local.set(
        spec.field("name")?.text() ?? "",
        (spec.field("alias") ?? spec.field("name"))?.text() ?? "",
      );
  const tabsName = local.get("Tabs");
  const listName = local.get("TabList");
  const tabName = local.get("Tab");
  const panelName = local.get("TabPanel");

  /** A migration plan for one `<Tabs>`, or why it can't be migrated. */
  const plan = (open: Node) => {
    const element = open.parent();
    if (!element?.is("jsx_element") || !listName || !tabName || !panelName)
      return {
        reason: "expected `<Tabs>` with a `<TabList>` and `<TabPanel>`s",
      };
    const [list, ...rest] = meaningful(element);
    if (nameOf(list) !== listName)
      return { reason: "the first child isn't a `<TabList>`" };
    const tabs = itemsOf(meaningful(list), tabName);
    const panels = itemsOf(rest, panelName);
    if (!tabs || !panels)
      return {
        reason:
          "tabs or panels aren't written out or rendered with one `.map()`, so they can't be numbered",
      };
    if (
      tabs.kind === "static" &&
      panels.kind === "static" &&
      tabs.elements.length !== panels.elements.length
    )
      return { reason: "the number of tabs and panels differ" };
    const attrs = attrsOf(open);
    if (attrs.some((a) => a.name === null))
      return {
        reason: "`{...spread}` may set `controlledIndex` or `onValueChange`",
      };
    return { attrs, list, tabs, panels };
  };

  const plans = tabsName
    ? tagsNamed(root, tabsName)
        .filter((t) => t.is("jsx_opening_element"))
        .map((open) => ({ open, plan: plan(open) }))
    : [];
  const tabsLeft = plans.some(({ plan: p }) => "reason" in p);
  const tabs =
    sd3.get("Tabs") ??
    (tabsLeft ||
    (tabsName !== "Tabs" &&
      rootNode.find({ rule: { kind: "identifier", regex: "^Tabs$" } }))
      ? "Sd3Tabs"
      : "Tabs");
  // Positions of the SDS elements that were migrated.
  const migrated = new Set<number>();
  const rename = (
    element: Node,
    to: string,
    extra: string[],
    drop: string[] = [],
  ) => {
    const open = openingOf(element);
    if (!open) return;
    migrated.add(open.range().start.index);
    const attrs = attrsOf(open);
    const icon = attrs.find((a) => a.name === "icon")?.value;
    const next = [
      ...extra,
      ...attrs
        .filter((a) => !drop.includes(a.name ?? "") && a.name !== "icon")
        .map((a) => a.node.text()),
    ];
    const iconChild = icon
      ? `<${tabs}.Tab.Icon>${asChild(icon)}</${tabs}.Tab.Icon>`
      : "";
    if (open.is("jsx_self_closing_element"))
      edits.push(
        open.replace(
          iconChild
            ? `${openTag(to, next)}${iconChild}</${to}>`
            : openTag(to, next, true),
        ),
      );
    else {
      edits.push(open.replace(openTag(to, next) + iconChild));
      const close: Node | null = element.field("close_tag");
      if (close) edits.push(close.replace(`</${to}>`));
    }
  };
  /** Gives each item a `value` by position. */
  const number = (items: Items, to: string) => {
    if (items.kind === "static") {
      items.elements.forEach((el, i) => {
        rename(el, to, [`value="${i}"`]);
      });
      return;
    }
    const params = paramsOf(items.fn);
    let index = params[1]?.text();
    if (!index) {
      index = items.fn.find({ rule: { kind: "identifier", regex: "^index$" } })
        ? "tabIndex"
        : "index";
      const p = params[0] as Node | undefined;
      const formal: Node | null = items.fn.field("parameters");
      if (formal && p)
        edits.push({
          startPos: p.range().end.index,
          endPos: p.range().end.index,
          insertedText: `, ${index}`,
        });
      else if (p) edits.push(p.replace(`(${p.text()}, ${index})`));
      else if (formal) edits.push(formal.replace(`(_, ${index})`));
    }
    rename(items.element, to, [`value={String(${index})}`]);
  };

  for (const { open, plan: p } of plans) {
    if ("reason" in p) {
      warn(
        where(open),
        `${p.reason ?? ""}, migrate \`<${tabsName ?? ""}>\` manually`,
      );
      continue;
    }
    const next: string[] = [];
    const toValue = (value: Node | null) => {
      const lit = literal(value);
      const expr = expressionOf(value);
      return expr?.is("number")
        ? `"${expr.text()}"`
        : lit !== null
          ? `"${lit}"`
          : `{String(${expr?.text() ?? ""})}`;
    };
    for (const a of p.attrs) {
      if (a.name === "defaultIndex")
        next.push(`defaultValue=${toValue(a.value)}`);
      else if (a.name === "controlledIndex")
        next.push(`value=${toValue(a.value)}`);
      else if (a.name === "isSelectOnFocus") {
        const lit = literal(a.value);
        if (lit === "true") next.push('activationMode="automatic"');
        else if (lit === null)
          next.push(
            `activationMode={${expressionOf(a.value)?.text() ?? ""} ? "automatic" : "manual"}`,
          );
      } else if (a.name === "onValueChange") {
        const handler = expressionOf(a.value);
        const params = handler?.is("arrow_function") ? paramsOf(handler) : null;
        const body = handler?.field("body");
        const first = params?.[0];
        const param: Node | null | undefined = first?.is("required_parameter")
          ? first.field("pattern")
          : first;
        if (
          handler &&
          params?.length === 1 &&
          param?.is("identifier") &&
          body &&
          !body.find({ rule: { kind: "identifier", regex: "^value$" } })
        ) {
          const declare = `const ${param.text()} = Number(value);`;
          next.push(
            `onValueChange={${asyncOf(handler)}(value) => ${
              body.is("statement_block")
                ? `{ ${declare} ${body.text().slice(1).trim()}`
                : `{ ${declare} return ${body.text()}; }`
            }}`,
          );
        } else if (handler) {
          const call =
            handler.is("identifier") || handler.is("member_expression")
              ? handler.text()
              : `(${handler.text()})`;
          next.push(`onValueChange={(value) => ${call}(Number(value))}`);
        }
      } else next.push(a.node.text());
    }
    edits.push(open.replace(openTag(tabs, next)));
    const close = open.parent()?.field("close_tag");
    if (close) edits.push(close.replace(`</${tabs}>`));
    rename(p.list, `${tabs}.List`, []);
    number(p.tabs, `${tabs}.Tab`);
    number(p.panels, `${tabs}.Panel`);
  }

  // Elements outside a migrated `<Tabs>`.
  for (const [name, to] of [
    [listName, "Tabs.List"],
    [tabName, "Tabs.Tab"],
    [panelName, "Tabs.Panel"],
  ] as const)
    if (name)
      for (const t of tagsNamed(root, name))
        if (
          !migrated.has(t.range().start.index) &&
          !t.is("jsx_closing_element")
        )
          warn(
            where(t),
            `\`<${name}>\` is now \`${to}\` with a \`value\`, migrate manually`,
          );
  const left = (name: string | undefined) =>
    !!name &&
    tagsNamed(root, name).some((t) => !migrated.has(t.range().start.index));
  const tabLinkName = local.get("TabLink");
  if (tabLinkName)
    for (const t of tagsNamed(root, tabLinkName))
      warn(where(t), "SD3 `Tabs` has no link tabs, migrate `TabLink` manually");

  // Imports.
  const anyMigrated = plans.some(({ plan: p }) => !("reason" in p));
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
      if (name in TYPES) {
        moved.push(
          TYPES[name] === alias
            ? type + alias
            : `${type}${TYPES[name]} as ${alias}`,
        );
        warn(
          where(spec),
          `SD3 \`${TYPES[name]}\` matches tabs by \`value\` instead of index, check its uses`,
        );
      } else if (
        name === "TabLink" ||
        name === "TabLinkProps" ||
        (name === "Tabs" && tabsLeft) ||
        (name !== "Tabs" && left(alias))
      )
        kept.push(spec.text());
      else if (!["Tabs", "TabList", "Tab", "TabPanel"].includes(name))
        kept.push(spec.text());
    }
    if (i === 0 && anyMigrated && !sd3.has("Tabs"))
      values.unshift(tabs === "Tabs" ? "Tabs" : `Tabs as ${tabs}`);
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

  for (const name of [tabsName, listName, tabName, panelName])
    if (name)
      warnOtherUses(
        root,
        name,
        `\`${name}\` passed around, SD3 \`Tabs\` matches tabs by \`value\`. Migrate manually`,
      );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
