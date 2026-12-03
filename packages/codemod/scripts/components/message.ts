import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  childrenOf,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-message";

/** SDS components → SD3 component, and the attributes SDS set before `{...props}`. */
const COMPONENTS: Record<string, { to: string; defaults: string[] }> = {
  ApplicationStatus: { to: "ApplicationStatus", defaults: [] },
  Alert: { to: "StatusMessage", defaults: ['role="alert"'] },
  ErrorSummary: {
    to: "StatusMessage",
    defaults: ['aria-live="polite"', "tabIndex={-1}"],
  },
  GuidePanel: { to: "StatusMessage", defaults: [] },
};

/** SDS prop types → SD3 type, imported under the SDS name. */
const TYPES: Record<string, string> = {
  ApplicationStatusProps: "ApplicationStatusProps",
  AlertProps: "StatusMessageProps",
  ErrorSummaryProps: "StatusMessageProps",
  GuidePanelProps: "StatusMessageProps",
};

/** Children that fit in `StatusMessage.Description`, a `<p>`. Anything else goes in `StatusMessage.Body`. */
const INLINE = new Set(
  "a abbr b br code em i kbd mark q s small span strong sub sup time u Link".split(
    " ",
  ),
);
const isInline = (child: Node) => {
  if (child.is("jsx_text") || child.is("jsx_expression")) return true;
  const tag = child.is("jsx_element")
    ? (child.field("open_tag") as Node | null)
    : child;
  const tagName: Node | null | undefined = tag?.field("name");
  return INLINE.has(tagName?.text() ?? "");
};

/**
 * `ApplicationStatus` → SD3 `ApplicationStatus` with the children in `.Message` and `callToAction` in `.Description`.
 * `Alert`, `ErrorSummary`, `GuidePanel` → `StatusMessage` with the children in `.Description` (inline content) or `.Body`,
 * and `callToAction` in `.Body`. Their SDS defaults (`role="alert"`, `aria-live`, `tabIndex`, `variant="critical"`) are kept.
 */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  // SD3 names already imported or otherwise taken in this file.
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
  const sdsLocals = new Set(
    sds
      .flatMap((s) => s.findAll({ rule: { kind: "import_specifier" } }))
      .map((s) => (s.field("alias") ?? s.field("name"))?.text()),
  );
  const isTaken = (name: string) =>
    !sdsLocals.has(name) &&
    rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } }) !==
      null;
  const localOf = (name: string) =>
    sd3.get(name) ?? (isTaken(name) ? `Sd3${name}` : name);
  const state = { imported: new Set(sd3.keys()) };
  const importSpec = (name: string) => {
    if (state.imported.has(name)) return [];
    state.imported.add(name);
    const local = localOf(name);
    return [local === name ? name : `${name} as ${local}`];
  };

  // SDS local name → SDS component name.
  const components = new Map<string, string>();
  for (const statement of sds) {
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
    const moved: string[] = [];
    const kept: string[] = [];
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      const alias = spec.field("alias")?.text();
      const type = spec.text().startsWith("type ") ? "type " : "";
      if (name in COMPONENTS) {
        components.set(alias ?? name, name);
        moved.push(...importSpec(COMPONENTS[name].to));
      } else if (TYPES[name]) {
        const local = alias ?? name;
        moved.push(
          TYPES[name] === local
            ? type + local
            : `${type}${TYPES[name]} as ${local}`,
        );
      } else {
        kept.push(spec.text());
        warn(
          where(spec),
          `\`${name}\` has no SD3 equivalent, migrate manually${name.startsWith("MessageButton") ? ": use `Button` from @sikt/sd3-design-system" : ""}`,
        );
      }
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
      const newline = text[end.index] === "\n" ? 1 : 0;
      edits.push({
        startPos: start.index,
        endPos: end.index + newline,
        insertedText: "",
      });
    }
  }

  for (const [from, name] of components) {
    const { to: target, defaults } = COMPONENTS[name];
    const to = localOf(target);
    const status = target === "ApplicationStatus";
    for (const tag of tagsNamed(root, from)) {
      const selfClosing = tag.is("jsx_self_closing_element");
      const element = selfClosing ? tag : (tag.parent() ?? tag);
      const attrs = attrsOf(tag);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      if (byName.has(null))
        warn(
          where(tag),
          `\`<${from} {...spread}>\` may set \`callToAction\`, migrate manually`,
        );

      const cta = byName.get("callToAction")?.value;
      const next = [
        ...defaults.filter((d) => !byName.has(d.split("=")[0])),
        ...attrs
          .filter(
            (a) =>
              a.name !== "callToAction" &&
              !(name === "ErrorSummary" && a.name === "variant"),
          )
          .map((a) => a.node.text()),
        // SDS forced it after `{...props}`.
        ...(name === "ErrorSummary" ? ['variant="critical"'] : []),
      ];

      const children = selfClosing ? [] : childrenOf(element);
      const closeTag = selfClosing ? null : element.field("close_tag");
      const inner =
        selfClosing || !closeTag
          ? ""
          : text
              .slice(tag.range().end.index, closeTag.range().start.index)
              .trim();
      if (!status && children.length === 1 && children[0].is("jsx_expression"))
        warn(
          where(tag),
          `SDS rendered nothing when the children were empty, \`<${to}>\` always renders: render it conditionally`,
        );

      const ctaText = cta ? asChild(cta) : "";
      const parts = status
        ? [
            inner && `<${to}.Message>${inner}</${to}.Message>`,
            ctaText && `<${to}.Description>${ctaText}</${to}.Description>`,
          ]
        : [
            inner &&
              (children.every(isInline)
                ? `<${to}.Description>${inner}</${to}.Description>`
                : `<${to}.Body>${inner}</${to}.Body>`),
            ctaText && `<${to}.Body>${ctaText}</${to}.Body>`,
          ];
      const body = parts.filter(Boolean).join("");
      edits.push(
        element.replace(
          body
            ? `${openTag(to, next)}${body}</${to}>`
            : openTag(to, next, true),
        ),
      );
    }
    if (from !== to)
      warnOtherUses(
        root,
        from,
        `\`${from}\` is now \`${to}\`, migrate manually`,
      );
  }

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
