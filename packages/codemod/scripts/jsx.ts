import type { SgNode, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";

/** Helpers shared by the component codemods. */

export type Node = SgNode<TSX>;

export interface Attr {
  node: Node;
  /** null for `{...spread}` */
  name: string | null;
  value: Node | null;
}

export const attrsOf = (tag: Node): Attr[] =>
  tag.children().flatMap((node): Attr[] => {
    if (node.is("jsx_expression")) return [{ node, name: null, value: null }];
    if (!node.is("jsx_attribute")) return [];
    const named = node.children().filter((c) => c.isNamed());
    return [
      { node, name: named.at(0)?.text() ?? "", value: named.at(1) ?? null },
    ];
  });

/** Opening and self-closing JSX tags named `name`. */
export const tagsNamed = (root: SgRoot<TSX>, name: string) =>
  root
    .root()
    .findAll({
      rule: {
        any: [
          { kind: "jsx_opening_element" },
          { kind: "jsx_self_closing_element" },
        ],
      },
    })
    .filter((tag) => tag.field("name")?.text() === name);
