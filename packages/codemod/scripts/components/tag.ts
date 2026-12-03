import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  literal,
  type Node,
  openTag,
  quoteAttr,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-tag";

/** SDS prop types → SD3 type, imported under the SDS name. */
const TYPES: Record<string, string> = {
  TagStatusProps: "TagStatusProps",
  TagCategoryProps: "TagProps",
};

const ICON =
  "`icon` doesn't work on SD3 `TagStatus`, which shows a fixed icon per variant";

/** Variants SD3 `TagStatus` has. `brand` and `neutral` are `Tag` colors in SD3. */
const STATUS = new Set(["success", "info", "warning", "critical"]);

/**
 * `<TagCategory category="N">` → `<Tag color="category-N">`, no category → `color="brand"`.
 * `<TagStatus variant>` → SD3 `<TagStatus variant>`, or `<Tag color>` for `brand` (the SDS default) and `neutral`.
 * `icon` → `<Tag.Icon>` in a `Tag`. SD3 `TagStatus` has a fixed icon per variant, so it's dropped there.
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

  // SDS local name → SDS component name.
  const components = new Map<string, string>();
  const typeSpecs: { statement: Node; specs: string[] }[] = [];
  for (const statement of sds) {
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
      const name = spec.field("name")?.text() ?? "";
      const local = spec.field("alias")?.text() ?? name;
      const type = spec.text().startsWith("type ") ? "type " : "";
      if (name === "TagStatus" || name === "TagCategory")
        components.set(local, name);
      else if (name in TYPES)
        specs.push(
          TYPES[name] === local
            ? type + local
            : `${type}${TYPES[name]} as ${local}`,
        );
    }
    typeSpecs.push({ statement, specs });
  }

  /** Why an element can't be migrated, or null. */
  const skipReason = (name: string, element: Node) => {
    const key = name === "TagCategory" ? "category" : "variant";
    const attr = attrsOf(element).find((a) => a.name === key);
    if (!attr) return null;
    const value = literal(attr.value);
    if (value === null)
      return name === "TagCategory"
        ? "dynamic `category`, migrate manually to `color={`category-${…}`}`"
        : "dynamic `variant`: SD3 `TagStatus` has no `brand` or `neutral`, those are `Tag` colors. Migrate manually";
    if (name === "TagCategory" && value === "8")
      return '`category="8"` has no SD3 color, migrate manually';
    return null;
  };
  // SDS components that stay imported because some element is left for manual migration.
  const left = new Set(
    [...components]
      .filter(([from, name]) =>
        tagsNamed(root, from).some((t) => skipReason(name, t)),
      )
      .map(([from]) => from),
  );
  const localOf = (name: string) =>
    sd3.get(name) ??
    (left.has(name) ||
    (!sdsLocals.has(name) &&
      rootNode.find({ rule: { kind: "identifier", regex: `^${name}$` } }))
      ? `Sd3${name}`
      : name);
  const tag = localOf("Tag");
  const status = localOf("TagStatus");
  const used = new Set<string>();

  for (const [from, name] of components) {
    for (const element of tagsNamed(root, from)) {
      const reason = skipReason(name, element);
      if (reason) {
        warn(where(element), reason);
        if (
          name === "TagStatus" &&
          attrsOf(element).some((a) => a.name === "icon")
        )
          warn(where(element), ICON);
        continue;
      }
      const selfClosing = element.is("jsx_self_closing_element");
      const node = selfClosing ? element : (element.parent() ?? element);
      const close = selfClosing ? null : node.field("close_tag");
      const attrs = attrsOf(element);
      const byName = new Map(attrs.map((a) => [a.name, a]));
      if (byName.has(null))
        warn(
          where(element),
          `\`<${from} {...spread}>\` may set SDS props, migrate manually`,
        );
      const rest = (...skip: string[]) =>
        attrs
          .filter((a) => !skip.includes(a.name ?? ""))
          .map((a) => a.node.text());
      const icon = byName.get("icon");
      const iconChild = icon?.value ? asChild(icon.value) : null;

      let to: string;
      let next: string[];
      if (name === "TagCategory") {
        const category = byName.get("category");
        const value = (category && literal(category.value)) ?? "brand";
        to = tag;
        next = [
          quoteAttr("color", category ? `category-${value}` : value),
          ...rest("category", "icon"),
        ];
      } else {
        const variant = byName.get("variant");
        const value = (variant && literal(variant.value)) ?? "brand";
        if (STATUS.has(value)) {
          to = status;
          next = rest("icon");
          if (iconChild) warn(where(element), `${ICON}. Dropped it`);
        } else {
          to = tag;
          next = [quoteAttr("color", value), ...rest("variant", "icon")];
        }
      }
      used.add(to);

      const tagIcon =
        to === tag && iconChild
          ? `<${tag}.Icon>${iconChild}</${tag}.Icon>`
          : "";
      if (selfClosing)
        edits.push(
          node.replace(
            tagIcon
              ? `${openTag(to, next)}${tagIcon}</${to}>`
              : openTag(to, next, true),
          ),
        );
      else {
        edits.push(element.replace(openTag(to, next) + tagIcon));
        if (close) edits.push(close.replace(`</${to}>`));
      }
    }
    warnOtherUses(
      root,
      from,
      `\`${from}\` is now \`Tag\` or \`TagStatus\`, migrate manually`,
    );
  }

  // Imports: the SD3 names used. SDS components with an element left for manual migration stay on SDS.
  typeSpecs.forEach(({ statement, specs }, i) => {
    const keyword = /^import\s+type\b/.test(statement.text())
      ? "import type"
      : "import";
    const quote = statement.field("source")?.text()[0] ?? '"';
    const sd3Names =
      i === 0
        ? [...used]
            .filter((local) => !sd3.has(local === tag ? "Tag" : "TagStatus"))
            .map((local) => {
              const name = local === tag ? "Tag" : "TagStatus";
              return local === name ? name : `${name} as ${local}`;
            })
        : [];
    const kept = statement
      .findAll({ rule: { kind: "import_specifier" } })
      .filter((spec) => {
        const n = spec.field("name")?.text() ?? "";
        const local = spec.field("alias")?.text() ?? n;
        return !(n in TYPES) && (!components.has(local) || left.has(local));
      })
      .map((spec) => spec.text());
    const moved = [...sd3Names, ...specs];
    const lines = [
      moved.length &&
        `${keyword} { ${moved.join(", ")} } from ${quote}${TO}${quote};`,
      kept.length &&
        `${keyword} { ${kept.join(", ")} } from ${quote}${FROM}${quote};`,
    ].filter(Boolean);
    if (lines.length) edits.push(statement.replace(lines.join("\n")));
    else {
      const { start, end } = statement.range();
      const newline = rootNode.text()[end.index] === "\n" ? 1 : 0;
      edits.push({
        startPos: start.index,
        endPos: end.index + newline,
        insertedText: "",
      });
    }
  });

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
