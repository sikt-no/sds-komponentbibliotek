import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt, warn } from "../shared.ts";

/** SDS component packages without a codemod, by package name. `true`: no SD3 equivalent yet. */
const MANUAL: Record<string, [name: string, noSd3?: true]> = {
  breadcrumbs: ["Breadcrumbs", true],
  combobox: ["Combobox", true],
  dialog: ["Dialog"],
  "filter-list": ["FilterList", true],
  "input-datepicker": ["InputDatepicker and InputDaterangepicker"],
  "input-file": ["InputFile"],
  popover: ["Popover"],
  "progress-indicator": ["ProgressIndicator"],
  section: ["Section", true],
  table: ["Table", true],
};

/** Warns about every import or path of an SDS component without a codemod. Changes nothing. */
const codemod: Codemod<TypesMap> = (root) => {
  const text = root.root().text();
  const pattern = new RegExp(
    String.raw`@sikt\/sds-(${Object.keys(MANUAL).join("|")})(?![\w-])`,
    "g",
  );
  for (const { index, 0: pkg, 1: key } of text.matchAll(pattern)) {
    const [name, noSd3] = MANUAL[key];
    const plural = name.includes(" and ");
    warn(
      `${root.filename()}:${lineAt(text, index)}`,
      noSd3
        ? `${name} (\`${pkg}\`) has no SD3 migration yet`
        : `${name} (\`${pkg}\`) ${plural ? "have no codemod, migrate them" : "has no codemod, migrate it"} to SD3 manually`,
    );
  }
  return Promise.resolve(null);
};

export default codemod;
