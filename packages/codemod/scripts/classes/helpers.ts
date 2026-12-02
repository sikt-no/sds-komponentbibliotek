import type { Codemod, Edit, SgNode, TypesMap } from "codemod:ast-grep";
import { location, warn } from "../shared.ts";
import { hasMapped, migrateClasses, renderAttr } from "./map.ts";
import {
  existingAttrs,
  expressionPieces,
  findHelper,
  returnExpression,
} from "./pieces.ts";

/**
 * Class helpers, step 1 of 2: `className={getMenuLinkClassName(…)}` where the helper returns SDS
 * classes. The helper can't add attributes, so this adds them to each element that calls it:
 * `data-variant="link"`. Runs before `migrate.ts`, which then rewrites the helper's own classes,
 * because once those are SD3 classes the attributes can't be derived any more.
 * The helper must be declared in the same file or imported from a relative path.
 */
const codemod: Codemod<TypesMap> = (root) => {
  const rootNode = root.root();
  const edits: Edit[] = [];
  for (const attr of rootNode.findAll({ rule: { kind: "jsx_attribute" } })) {
    const named = attr.children().filter((c) => c.isNamed());
    const call = named
      .at(1)
      ?.children()
      .find((c) => c.isNamed());
    const callee =
      call?.kind() === "call_expression"
        ? (call.field("function" as never) as SgNode | null)
        : null;
    const name = callee?.text() ?? "";
    if (
      !["className", "class"].includes(named.at(0)?.text() ?? "") ||
      call?.kind() !== "call_expression" ||
      !/^[\w$]+$/.test(name)
    )
      continue;

    const fn = findHelper(root, name);
    const returned = fn ? returnExpression(fn) : null;
    const pieces = returned
      ? expressionPieces(returned, [], null, true)
      : "unsupported";
    if (pieces === "unsupported" || !pieces.some((p) => hasMapped(p.text)))
      continue;
    // A condition inside the helper uses its own parameters, which don't exist here.
    if (pieces.some((p) => p.cond?.length && hasMapped(p.text))) {
      warn(
        location(root, attr),
        `\`${name}()\` sets SDS classes conditionally, migrate manually`,
      );
      continue;
    }
    const result = migrateClasses(pieces);
    if (!result) continue;
    if ("conflict" in result) {
      warn(
        location(root, attr),
        `\`${name}()\` classes need both ${result.conflict}, migrate manually`,
      );
      continue;
    }
    const existing = existingAttrs(attr);
    const clash = result.attrs.find(([k]) => existing.has(k));
    if (clash) {
      warn(
        location(root, attr),
        `element already has \`${clash[0]}\`, migrate manually`,
      );
      continue;
    }
    const end = attr.range().end.index;
    edits.push({
      startPos: end,
      endPos: end,
      insertedText: result.attrs.map((a) => ` ${renderAttr(a)}`).join(""),
    });
  }
  return Promise.resolve(edits.length ? rootNode.commitEdits(edits) : null);
};

export default codemod;
