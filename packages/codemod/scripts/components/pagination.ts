import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import {
  attrsOf,
  type Node,
  removeStylesheetImports,
  tagsNamed,
  TO,
  warnOtherUses,
} from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-pagination";

/** SDS label props SD3 doesn't have. SD3 shows visible "Forrige"/"Neste" labels, set through `i18n`. */
const LABELS = new Set(["ariaLabelPrevious", "ariaLabelNext", "ariaLabelItem"]);

/**
 * SDS `onClick(event, index)` as SD3 `onPageChange(index)`, or null if it can't be rewritten:
 * only an inline function with an `(event, index)` signature whose body doesn't use `event`.
 */
function onPageChange(handler: Node): string | null {
  if (!handler.is("arrow_function") && !handler.is("function_expression"))
    return null;
  const params = (handler.field("parameters") as Node | null)
    ?.children()
    .filter((c) => c.isNamed());
  if (params?.length !== 2) return null;
  const event = params[0].is("required_parameter")
    ? (params[0].field("pattern") as Node | null)
    : params[0];
  const body = handler
    .children()
    .filter((c) => c.isNamed())
    .at(-1);
  if (!event?.is("identifier") || !body) return null;
  const usesEvent = body.find({
    rule: { kind: "identifier", regex: `^${event.text()}$` },
  });
  if (usesEvent) return null;
  const { start } = params[0].range();
  const { start: next } = params[1].range();
  const text = handler.text();
  const offset = handler.range().start.index;
  return text.slice(0, start.index - offset) + text.slice(next.index - offset);
}

/** `<Pagination onClick={(event, index) => …} ariaLabel…>` → `<Pagination onPageChange={(index) => …}>`. */
function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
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
      if (name === "Pagination")
        from = (spec.field("alias") ?? spec.field("name"))?.text() ?? null;
      if (name === "PaginationProps")
        warn(
          where(spec),
          "SD3 `PaginationProps` has `onPageChange(index)` instead of `onClick(event, index)`, and no `ariaLabel*` props. Check its uses",
        );
    }
    const source = statement.field("source");
    if (source)
      edits.push(source.replace(`${source.text()[0]}${TO}${source.text()[0]}`));
  }
  if (!from) return edits.length ? rootNode.commitEdits(edits) : null;

  for (const tag of tagsNamed(root, from)) {
    const attrs = attrsOf(tag);
    if (attrs.some((a) => a.name === null))
      warn(
        where(tag),
        `\`<${from} {...spread}>\` may set \`onClick\` or \`ariaLabel*\` props, migrate manually`,
      );
    for (const a of attrs) {
      const remove = () => {
        const { start, end } = a.node.range();
        // The attribute and the whitespace before it.
        const before = rootNode.text().slice(0, start.index);
        edits.push({
          startPos: start.index - (before.length - before.trimEnd().length),
          endPos: end.index,
          insertedText: "",
        });
      };
      if (a.name && LABELS.has(a.name)) {
        warn(
          where(a.node),
          `SD3 \`Pagination\` has no \`${a.name}\`, dropped it. Its previous and next buttons have visible labels, set through \`i18n\``,
        );
        remove();
      } else if (a.name === "onClick") {
        const handler = a.value?.is("jsx_expression")
          ? a.value.children().find((c) => c.isNamed())
          : null;
        const next = handler ? onPageChange(handler) : null;
        if (next) edits.push(a.node.replace(`onPageChange={${next}}`));
        else
          warn(
            where(a.node),
            "SD3 `Pagination` calls `onPageChange(index)` instead of `onClick(event, index)`, migrate manually",
          );
      }
    }
  }
  warnOtherUses(
    root,
    from,
    `\`${from}\` passed around, \`onClick(event, index)\` is now \`onPageChange(index)\`. Migrate manually`,
  );

  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
