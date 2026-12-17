import { readdirSync } from "fs";
import type { Codemod, TypesMap } from "codemod:ast-grep";
import { findUse } from "../dependencies.ts";
import { lineAt, removeStylesheets, warn } from "../shared.ts";

/** Packages per `component` param. */
const PACKAGES: Record<string, string[]> = {
  breadcrumbs: ["breadcrumbs"],
  button: ["button"],
  card: ["card"],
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
  table: ["table"],
  tabs: ["tabs"],
  tag: ["tag"],
  toggle: ["toggle"],
  typography: ["core"],
};

/**
 * Packages with components the codemod leaves, such as sds-core `Figure` and sds-input `Input`.
 * Their stylesheet stays while any source file in the project still imports a component from them.
 */
const SHARED = new Set(["core", "input"]);

/** The nearest folder above `file` with a `package.json`, the project to search, or null if there is none. */
function projectOf(file: string): string | null {
  let dir = file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : ".";
  for (;;) {
    if (readdirSync(dir || "/").includes("package.json")) return dir || "/";
    if (!dir.includes("/")) return null;
    dir = dir.slice(0, dir.lastIndexOf("/"));
  }
}
// ponytail: scans the project once per package and run, a cache is enough for one workflow step.
const stillImported = new Map<string, boolean>();
const isImported = (file: string, name: string) => {
  try {
    return searchImports(file, name);
  } catch {
    // Can't search the project, e.g. without file system access: keep the stylesheet.
    return true;
  }
};
const searchImports = (file: string, name: string) => {
  const dir = projectOf(file);
  // No project to search: keep the stylesheet rather than scan the whole disk.
  if (dir === null) return true;
  const key = `${dir}:${name}`;
  if (!stillImported.has(key))
    stillImported.set(
      key,
      findUse(
        dir,
        new RegExp(
          String.raw`(\bfrom|\brequire\()\s*["']@sikt\/sds-${name}["']`,
        ),
      ) !== null,
    );
  return stillImported.get(key) ?? true;
};

/**
 * Removes SDS component stylesheet imports. SD3 styles come with the design system.
 * In markup files (Astro, Vue, Svelte) it also flags component imports, e.g. React islands in Astro,
 * which only the JS/TS steps can rewrite.
 */
const codemod: Codemod<TypesMap> = (root, options) => {
  const packages = PACKAGES[options.params.component] ?? [
    "breadcrumbs",
    "button",
    "card",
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
    "table",
    "tabs",
    "tag",
    "input",
    "toggle",
  ];
  // A dry run hasn't written the migrated files, so it shows them as if every use was migrated.
  const stylesheets = packages.filter(
    (name) =>
      !SHARED.has(name) ||
      options.dryRun === true ||
      !isImported(root.filename(), name),
  );
  const text = root.root().text();
  const next = stylesheets.length
    ? removeStylesheets(text, stylesheets.join("|"))
    : text;
  // JS/TS files: the component steps rewrite those imports.
  const markup = options.language.toLowerCase() === "html";
  if (markup)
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
