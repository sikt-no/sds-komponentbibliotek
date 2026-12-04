import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  childrenOf,
  importsFromSd3,
  literal,
  type Node,
  openTag,
  quoteAttr,
  removeStylesheetImports,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-button";
/** Exports that move to SD3. `ButtonGroup` becomes `Button.Group`. */
const MOVED = new Set([
  "Button",
  "ButtonGroup",
  "ButtonLink",
  "ButtonProps",
  "ButtonLinkProps",
]);
/** Exports replaced by `Button`, not imported themselves. */
const REPLACED = new Set(["ButtonGroup", "ButtonLink"]);

/** SDS `variant` → SD3 `theme` + `variant`. Unset SD3 props fall back to SD3 defaults (`main`, `primary`). */
const VARIANTS: Partial<Record<string, { theme?: string; variant?: string }>> =
  {
    strong: {},
    subtle: { variant: "secondary" },
    transparent: { variant: "tertiary" },
    critical: { theme: "critical" },
    neutral: { theme: "neutral", variant: "secondary" },
    "neutral-transparent": { theme: "neutral", variant: "tertiary" },
  };

interface Import {
  statement: Node;
  keyword: string;
  quote: string;
  moved: string[];
  kept: string[];
}

function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  // Local names of SDS Button exports. The import edits wait until we know whether `Badge` is needed.
  const local = new Map<string, string>();
  const imports: Import[] = [];
  for (const statement of rootNode.findAll({
    rule: {
      kind: "import_statement",
      has: { field: "source", regex: `^.${FROM}.$` },
    },
  })) {
    const clause = statement.find({ rule: { kind: "import_clause" } });
    const named = clause?.find({ rule: { kind: "named_imports" } });
    if (
      !clause ||
      !named ||
      clause.children().some((c) => !c.is("named_imports"))
    ) {
      warn(
        where(statement),
        `default or namespace import of ${FROM}, migrate manually`,
      );
      continue;
    }
    const entry: Import = {
      statement,
      keyword: /^import\s+type\b/.test(statement.text())
        ? "import type"
        : "import",
      quote: statement.field("source")?.text()[0] ?? '"',
      moved: [],
      kept: [],
    };
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text() ?? "";
      const alias = spec.field("alias")?.text();
      local.set(name, alias ?? name);
      if (name === "ButtonLinkProps") {
        // SD3 `<Button asChild>` takes the link as its child, its props are `ButtonProps`.
        const type = /^type\s/.test(spec.text()) ? "type " : "";
        entry.moved.push(`${type}ButtonProps as ${alias ?? name}`);
        warn(
          where(spec),
          `\`ButtonLinkProps\` is now SD3 \`ButtonProps\`, which has no \`href\` or other anchor props, check its uses`,
        );
      } else if (MOVED.has(name)) {
        if (!REPLACED.has(name)) entry.moved.push(spec.text());
      } else {
        entry.kept.push(spec.text());
        warn(
          where(spec),
          `\`${name}\` has no SD3 equivalent, migrate manually`,
        );
      }
    }
    // `ButtonGroup`/`ButtonLink` without `Button` still need `Button`.
    if ([...REPLACED].some((n) => local.has(n)) && !local.has("Button")) {
      local.set("Button", "Button");
      entry.moved.unshift("Button");
    }
    imports.push(entry);
  }
  if (local.size === 0)
    return edits.length ? rootNode.commitEdits(edits) : null;

  const button = local.get("Button") ?? "Button";
  const icon = (value: Node) =>
    `<${button}.Icon>${asChild(value)}</${button}.Icon>`;
  let needsBadge = false;

  for (const tag of rootNode.findAll({
    rule: {
      any: [
        { kind: "jsx_opening_element" },
        { kind: "jsx_self_closing_element" },
      ],
    },
  })) {
    const name = tag.field("name")?.text();
    const selfClosing = tag.is("jsx_self_closing_element");
    const element = selfClosing ? tag : (tag.parent() ?? tag);
    const closing = selfClosing ? null : element.field("close_tag");

    if (!name) continue; // fragment
    const isButton = name === local.get("Button");
    const isGroup = name === local.get("ButtonGroup");
    const isLink = name === local.get("ButtonLink");
    if (!isButton && !isGroup && !isLink) continue;

    const attrs = attrsOf(tag);
    const byName = new Map(attrs.map((a) => [a.name, a]));
    if (byName.has(null)) {
      // The SDS name is no longer imported: rename the tag, leave the props alone.
      const to = isGroup ? `${button}.Group` : isLink ? button : null;
      const tagName = tag.field("name");
      if (to && tagName) {
        edits.push(tagName.replace(to));
        if (closing) edits.push(closing.replace(`</${to}>`));
      }
      warn(
        where(tag),
        `\`<${name} {...spread}>\` may set SDS props, migrate manually`,
      );
      continue;
    }
    const dynamic = [...byName.values()].find(
      (a) =>
        ["variant", "size", "iconVariant", "orientation"].includes(
          a.name ?? "",
        ) && literal(a.value) === null,
    );
    if (dynamic) {
      warn(
        where(dynamic.node),
        `\`${dynamic.node.text()}\` is dynamic, migrate manually`,
      );
      continue;
    }
    const value = (key: string) => {
      const a = byName.get(key);
      return a ? literal(a.value) : undefined;
    };

    if (isGroup) {
      const position = value("variant") ?? "split";
      const orientation = value("orientation");
      const rest = attrs
        .filter((a) => a.name !== "variant" && a.name !== "orientation")
        .map((a) => a.node.text());
      const next = [
        quoteAttr("position", position),
        ...(orientation === "vertical" ? ['direction="vertical"'] : []),
        ...rest,
      ];
      edits.push(tag.replace(openTag(`${button}.Group`, next, selfClosing)));
      if (closing) edits.push(closing.replace(`</${button}.Group>`));
      continue;
    }

    const mapped = VARIANTS[value("variant") ?? "subtle"];
    if (!mapped) {
      warn(
        where(byName.get("variant")?.node ?? tag),
        `unknown variant, migrate manually`,
      );
      continue;
    }

    const size = value("size");
    const iconAttr = byName.get("icon");
    const iconVariant = value("iconVariant") ?? "right";
    const rest = attrs
      .filter(
        (a) =>
          !["variant", "size", "icon", "iconVariant", "notification"].includes(
            a.name ?? "",
          ),
      )
      .map((a) => a.node.text());
    const mappedAttrs = [
      ...(mapped.theme ? [quoteAttr("theme", mapped.theme)] : []),
      ...(mapped.variant ? [quoteAttr("variant", mapped.variant)] : []),
      ...(size && size !== "default" ? [quoteAttr("size", size)] : []),
    ];
    // `<ButtonLink href>` → `<Button asChild><a href>`. With `asChild`, the child already is the link.
    const anchor = isLink && !byName.has("asChild");
    if (isLink && !anchor && iconAttr) {
      warn(
        where(iconAttr.node),
        `\`icon\` with \`asChild\`: put \`<${button}.Icon>\` inside the child element manually`,
      );
      continue;
    }
    const outer = anchor
      ? ["asChild", ...mappedAttrs]
      : [...mappedAttrs, ...rest];
    const inner = anchor ? rest : null;

    if (iconAttr?.value && (selfClosing || iconVariant === "only")) {
      if (!byName.has("aria-label") && !byName.has("aria-labelledby")) {
        const children = selfClosing ? [] : childrenOf(element);
        const label = children.every((c) => c.is("jsx_text"))
          ? children
              .map((c) => c.text())
              .join(" ")
              .replace(/\s+/g, " ")
              .trim()
          : "";
        if (!label) {
          warn(
            where(tag),
            "icon-only button needs `aria-label`, migrate manually",
          );
          continue;
        }
        (inner ?? outer).push(quoteAttr("aria-label", label));
      }
    }

    // `notification={X}` → `<Badge.Position>X<Button …/></Badge.Position>`
    const notification = byName.get("notification")?.value;
    const before = notification
      ? `<Badge.Position>${asChild(notification)}`
      : "";
    const after = notification ? "</Badge.Position>" : "";
    if (notification) needsBadge = true;

    const open =
      before + openTag(button, outer) + (inner ? openTag("a", inner) : "");
    const close = `${inner ? "</a>" : ""}</${button}>${after}`;

    if (!iconAttr?.value) {
      if (selfClosing)
        edits.push(
          tag.replace(
            inner
              ? open + close
              : before + openTag(button, outer, true) + after,
          ),
        );
      else {
        edits.push(tag.replace(open));
        if ((isLink || notification) && closing)
          edits.push(closing.replace(close));
      }
      continue;
    }

    const iconChild = icon(iconAttr.value);
    if (selfClosing || iconVariant === "only") {
      edits.push(element.replace(open + iconChild + close));
    } else if (closing) {
      edits.push(tag.replace(iconVariant === "left" ? open + iconChild : open));
      edits.push(
        closing.replace(iconVariant === "left" ? close : iconChild + close),
      );
    }
  }

  // `Badge.Position` needs `Badge`, unless the file already imports it from SD3.
  const addBadge = needsBadge && !importsFromSd3(root, "Badge");
  imports.forEach(({ statement, keyword, quote, moved, kept }, i) => {
    const lines = [
      moved.length &&
        `${keyword} { ${moved.join(", ")} } from ${quote}${TO}${quote};`,
      i === 0 && addBadge && `import { Badge } from ${quote}${TO}${quote};`,
      kept.length &&
        `${keyword} { ${kept.join(", ")} } from ${quote}${FROM}${quote};`,
    ].filter(Boolean);
    edits.push(statement.replace(lines.join("\n")));
  });

  const group = local.get("ButtonGroup");
  if (group)
    warnOtherUses(
      root,
      group,
      `\`${group}\` is now \`${button}.Group\`, migrate manually`,
    );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
