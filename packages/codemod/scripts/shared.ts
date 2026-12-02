import type { SgNode, SgRoot } from "codemod:ast-grep";

export const location = (
  root: Pick<SgRoot, "filename">,
  node: Pick<SgNode, "range">,
) => `${root.filename()}:${node.range().start.line + 1}`;

/** 1-based line of a character offset in text. */
export const lineAt = (text: string, index: number) =>
  text.slice(0, index).split("\n").length;

export const warn = (where: string, message: string) => {
  console.warn(`[sd3-codemod] ${where}: ${message}`);
};
