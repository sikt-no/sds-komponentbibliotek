import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  asChild,
  attrsOf,
  literal,
  type Node,
  openTag,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-details";

/** SDS sizes → SD3. `large` was the SDS default, `standard` is the SD3 one. */
const SIZES: Record<string, string | null> = { large: null, small: "compact" };

/** `<Details summary={…} size>{children}</Details>` → `<Details size><Details.Summary>…</Details.Summary><Details.Content>…</Details.Content></Details>`. */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  const text = rootNode.text();
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  const where = (node: Node) => location(root, node);

  let from: string | null = null;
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
    for (const spec of named.findAll({ rule: { kind: "import_specifier" } })) {
      const name = spec.field("name")?.text();
      if (name === "Details")
        from = (spec.field("alias") ?? spec.field("name"))?.text() ?? null;
      if (name === "DetailsProps")
        warn(
          where(spec),
          "SD3 `DetailsProps` has no `summary`, and `size` is `standard` or `compact`. Check its uses",
        );
    }
    const source = statement.field("source");
    if (source)
      edits.push(source.replace(`${source.text()[0]}${TO}${source.text()[0]}`));
  }
  if (!from) return edits.length ? rootNode.commitEdits(edits) : null;

  for (const tag of tagsNamed(root, from)) {
    const selfClosing = tag.is("jsx_self_closing_element");
    const element = selfClosing ? tag : (tag.parent() ?? tag);
    const attrs = attrsOf(tag);
    const byName = new Map(attrs.map((a) => [a.name, a]));
    if (byName.has(null))
      warn(
        where(tag),
        `\`<${from} {...spread}>\` may set \`summary\` or \`size\`, migrate manually`,
      );

    const size = byName.get("size");
    const sizeValue = size ? literal(size.value) : null;
    if (size && (sizeValue === null || !(sizeValue in SIZES)))
      warn(
        where(tag),
        "dynamic `size`: SD3 sizes are `standard` (SDS `large`) and `compact` (SDS `small`). Migrate manually",
      );
    const next = attrs.flatMap((a) => {
      if (a.name === "summary") return [];
      if (a.name === "size" && sizeValue !== null && sizeValue in SIZES) {
        const to = SIZES[sizeValue];
        return to ? [`size="${to}"`] : [];
      }
      return [a.node.text()];
    });

    const summary = byName.get("summary")?.value;
    const closeTag = selfClosing ? null : element.field("close_tag");
    const inner =
      selfClosing || !closeTag
        ? ""
        : text
            .slice(tag.range().end.index, closeTag.range().start.index)
            .trim();
    const body = [
      summary && `<${from}.Summary>${asChild(summary)}</${from}.Summary>`,
      inner && `<${from}.Content>${inner}</${from}.Content>`,
    ].join("");
    edits.push(
      element.replace(
        body
          ? `${openTag(from, next)}${body}</${from}>`
          : openTag(from, next, true),
      ),
    );
  }
  warnOtherUses(
    root,
    from,
    `\`${from}\` passed around, \`summary\` is now \`${from}.Summary\`. Migrate manually`,
  );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
