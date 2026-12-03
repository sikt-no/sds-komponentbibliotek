import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt, warn } from "../shared.ts";

/** SDS component packages without a codemod, by package name. */
const MANUAL: Record<string, string> = {
  breadcrumbs: "Breadcrumbs",
  card: "Card",
  combobox: "Combobox",
  dialog: "Dialog",
  "filter-list": "FilterList",
  "input-datepicker": "InputDatepicker and InputDaterangepicker",
  "input-file": "InputFile",
  popover: "Popover",
  "progress-indicator": "ProgressIndicator",
  section: "Section",
  table: "Table",
};

/** Warns about every import or path of an SDS component that needs manual migration. Changes nothing. */
const codemod: Codemod<TypesMap> = (root) => {
  const text = root.root().text();
  const pattern = new RegExp(
    String.raw`@sikt\/sds-(${Object.keys(MANUAL).join("|")})(?![\w-])`,
    "g",
  );
  for (const { index, 0: pkg, 1: name } of text.matchAll(pattern))
    warn(
      `${root.filename()}:${lineAt(text, index)}`,
      `${MANUAL[name]} (\`${pkg}\`) ${MANUAL[name].includes(" and ") ? "have no codemod, migrate them" : "has no codemod, migrate it"} to SD3 manually`,
    );
  return Promise.resolve(null);
};

export default codemod;
