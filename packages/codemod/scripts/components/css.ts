import type { Codemod, TypesMap } from "codemod:ast-grep";
import { removeStylesheets } from "../shared.ts";

/** Removes SDS component stylesheet imports. SD3 styles come with the design system. */
const codemod: Codemod<TypesMap> = (root) => {
  const text = root.root().text();
  const next = removeStylesheets(text, "button|notification");
  return Promise.resolve(next === text ? null : next);
};

export default codemod;
