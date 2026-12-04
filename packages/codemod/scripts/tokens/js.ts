import type { Codemod, Edit, SgNode, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import { location, warn } from "../shared.ts";
import { leafEdits, map, values } from "./shared.ts";

const SDS_MODULE = {
  kind: "string",
  regex: String.raw`^.@sikt/sds-tokens(/dist/js/tokens(\.m?js)?)?.$`,
} as const;

/** ["space", "component", "600"] → `.space.component["600"]` */
const toAccess = (sd3Path: string) =>
  sd3Path
    .split(".")
    .map((s) => (/^[A-Za-z_$][\w$]*$/.test(s) ? `.${s}` : `["${s}"]`))
    .join("");

/** Walk `a.b["c"].d` down to `a`, collecting segments. Returns null for dynamic access like `a[b]`. */
function unwind(
  node: SgNode<TSX>,
): { base: SgNode<TSX>; segments: string[] } | null {
  const segments: string[] = [];
  let current: SgNode<TSX> = node;
  for (;;) {
    if (current.is("member_expression")) {
      segments.unshift(current.field("property").text());
      current = current.field("object");
    } else if (current.is("subscript_expression")) {
      const index = current.field("index");
      if (index.is("string")) segments.unshift(index.text().slice(1, -1));
      else if (index.is("number")) segments.unshift(index.text());
      else return null;
      current = current.field("object");
    } else {
      return { base: current, segments };
    }
  }
}

/**
 * JS/TS: rewrites `tokens.….$value` chains on the imported SDS tokens object,
 * plus tokens and package paths in strings (imports, inline styles, CSS-in-JS).
 */
function migrate(root: SgRoot<TSX>, inline: boolean): string | null {
  const rootNode = root.root();
  // leafEdits only reads text, so it works on any language
  const edits: Edit[] = leafEdits(root as unknown as SgRoot, inline);

  // Local names of the SDS tokens object: default/namespace imports and require().
  const names = new Set(
    rootNode
      .findAll({
        rule: {
          any: [
            {
              kind: "identifier",
              inside: {
                kind: "import_clause",
                inside: { kind: "import_statement", has: SDS_MODULE },
              },
            },
            {
              kind: "identifier",
              inside: {
                kind: "namespace_import",
                inside: {
                  kind: "import_clause",
                  inside: { kind: "import_statement", has: SDS_MODULE },
                },
              },
            },
            {
              kind: "identifier",
              inside: {
                kind: "variable_declarator",
                field: "name",
                has: {
                  kind: "call_expression",
                  has: { kind: "arguments", has: SDS_MODULE },
                },
              },
            },
          ],
        },
      })
      .map((n) => n.text()),
  );
  if (names.size === 0)
    return edits.length ? rootNode.commitEdits(edits) : null;

  const handled = new Set<number>();
  for (const chain of rootNode.findAll({
    rule: {
      kind: "member_expression",
      has: { field: "property", regex: "^\\$value$" },
    },
  })) {
    const object = chain.field("object");
    if (!object) continue;
    const unwound = unwind(object);
    if (
      !unwound ||
      !unwound.base.is("identifier") ||
      !names.has(unwound.base.text())
    )
      continue;

    const { base, segments } = unwound;
    const prefix = segments[0] === "default" ? `.${segments.shift()}` : "";
    const key = segments.join("-").replaceAll("_", "-");
    const to = map[key];
    handled.add(base.range().start.index);

    const value = to === null && inline ? values[key]?.js : undefined;
    if (to)
      edits.push(object.replace(`${base.text()}${prefix}${toAccess(to)}`));
    else if (value !== undefined) {
      // `--param unmapped=value`: the whole `tokens.….$value` becomes the SDS value.
      edits.push(chain.replace(JSON.stringify(value)));
      warn(
        location(root, chain),
        `${object.text()} has no SD3 equivalent, inlined its SDS value ${value}`,
      );
    } else
      warn(
        location(root, chain),
        `${object.text()} ${to === null ? "has no SD3 equivalent" : "is not a known SDS token"}, migrate manually`,
      );
  }

  // Anything else (destructuring, passing the object around) needs a human.
  for (const ref of rootNode.findAll({
    rule: {
      kind: "identifier",
      not: { inside: { kind: "import_statement", stopBy: "end" } },
    },
  })) {
    if (!names.has(ref.text()) || handled.has(ref.range().start.index))
      continue;
    const parent = ref.parent();
    const isRequireBinding =
      parent?.is("variable_declarator") && parent.find({ rule: SDS_MODULE });
    if (isRequireBinding) continue;
    warn(
      location(root, ref),
      `\`${parent?.text() ?? ref.text()}\` uses SDS tokens in a way the codemod can't rewrite, migrate manually`,
    );
  }

  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root, options) =>
  Promise.resolve(migrate(root, options.params.unmapped === "value"));

export default codemod;
