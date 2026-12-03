import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt, removeStylesheets, warn } from "../shared.ts";

/**
 * Packages per `component` param. Typography is in sds-core and the inputs in sds-input,
 * whose stylesheets stay: their other components still use them.
 */
const PACKAGES: Record<string, string[]> = {
  button: ["button"],
  checkbox: ["checkbox"],
  chip: ["chip"],
  details: ["details"],
  footer: ["footer"],
  form: ["form"],
  header: ["header"],
  input: ["input"],
  list: ["list"],
  message: ["message"],
  notification: ["notification"],
  pagination: ["pagination"],
  radio: ["radio"],
  select: ["select"],
  tabs: ["tabs"],
  tag: ["tag"],
  toggle: ["toggle"],
  typography: ["core"],
};

/**
 * Removes SDS component stylesheet imports. SD3 styles come with the design system.
 * In markup files (Astro, Vue, Svelte) it also flags component imports, e.g. React islands in Astro,
 * which only the JS/TS steps can rewrite.
 */
const codemod: Codemod<TypesMap> = (root, options) => {
  const packages = PACKAGES[options.params.component] ?? [
    "button",
    "checkbox",
    "chip",
    "core",
    "details",
    "footer",
    "form",
    "header",
    "list",
    "message",
    "notification",
    "pagination",
    "radio",
    "select",
    "tabs",
    "tag",
    "input",
    "toggle",
  ];
  const stylesheets = packages.filter(
    (name) => name !== "core" && name !== "input",
  );
  const text = root.root().text();
  const next = stylesheets.length
    ? removeStylesheets(text, stylesheets.join("|"))
    : text;
  for (const { index, 1: pkg } of next.matchAll(
    new RegExp(
      String.raw`\bfrom\s+["'](@sikt\/sds-(?:${packages.join("|")}))["']`,
      "g",
    ),
  ))
    warn(
      `${root.filename()}:${lineAt(next, index)}`,
      `components from \`${pkg}\` are not migrated in this file type, migrate them by hand`,
    );
  return Promise.resolve(next === text ? null : next);
};

export default codemod;
