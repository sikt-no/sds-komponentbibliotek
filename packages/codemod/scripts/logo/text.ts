import type { Codemod, TypesMap } from "codemod:ast-grep";
import { renameLogo } from "./shared.ts";

/** CSS and HTML: stylesheet imports and asset paths such as `<link rel="icon" href="…/Favicon-Light.svg">`. */
const codemod: Codemod<TypesMap> = (root) => {
  const text = root.root().text();
  const next = renameLogo(text);
  return Promise.resolve(next === text ? null : next);
};

export default codemod;
