import { readdirSync, readFileSync } from "fs";
import type { Codemod, TypesMap } from "codemod:ast-grep";
import { lineAt, warn } from "./shared.ts";

/**
 * SDS packages each job migrates away from, and the SD3 package that replaces them.
 * Each job runs `swapDependencies(job)` as its last step, see `scripts/<job>/dependencies.ts`.
 * `src/dependencies.test.mjs` checks the versions against this repo.
 */
export const PACKAGES = {
  tokens: {
    from: ["@sikt/sds-tokens"],
    to: "@sikt/sd3-design-tokens",
    version: "^0.4.1",
  },
  components: {
    from: [
      "@sikt/sds-breadcrumbs",
      "@sikt/sds-button",
      "@sikt/sds-card",
      "@sikt/sds-checkbox",
      "@sikt/sds-chip",
      "@sikt/sds-core",
      "@sikt/sds-details",
      "@sikt/sds-footer",
      "@sikt/sds-form",
      "@sikt/sds-header",
      "@sikt/sds-input",
      "@sikt/sds-list",
      "@sikt/sds-message",
      "@sikt/sds-notification",
      "@sikt/sds-pagination",
      "@sikt/sds-radio",
      "@sikt/sds-select",
      "@sikt/sds-table",
      "@sikt/sds-tabs",
      "@sikt/sds-tag",
      "@sikt/sds-toggle",
    ],
    to: "@sikt/sd3-design-system",
    version: "^0.5.0",
  },
  icons: {
    from: ["@sikt/sds-icons"],
    to: "@sikt/sd3-design-system",
    version: "^0.5.0",
  },
  logo: {
    from: ["@sikt/sds-logo"],
    to: "@sikt/sd3-sikt-logo",
    version: "^0.1.2",
  },
};

export type Job = keyof typeof PACKAGES;
type Swap = (typeof PACKAGES)[Job];

const SECTIONS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
];
const SOURCE =
  /\.(css|pcss|scss|sass|html|vue|astro|svelte|js|jsx|mjs|cjs|ts|tsx)$/;
const SKIP = new Set(["node_modules", "dist", ".git"]);

/** Swaps SDS dependencies for SD3 ones. `usedIn(name)` returns a file still using `name`, which then stays. */
export function rewrite(
  text: string,
  { from, to, version }: Swap,
  usedIn: (name: string) => string | null,
): { text: string; kept: { name: string; file: string }[] } {
  const json = JSON.parse(text) as Partial<
    Record<string, Record<string, string>>
  >;
  const kept: { name: string; file: string }[] = [];

  const present = SECTIONS.filter((s) => from.some((f) => json[s]?.[f]));
  if (present.length) {
    const hasTo = SECTIONS.some((s) => json[s]?.[to]);
    present.forEach((section, i) => {
      const deps = json[section] ?? {};
      const keys = Object.keys(deps);
      const sorted = keys.every((k, j) => j === 0 || keys[j - 1] <= k);
      const entries = Object.entries(deps).flatMap(
        ([name, range]): [string, string][] => {
          if (!from.includes(name)) return [[name, range]];
          const file = usedIn(name);
          if (file) {
            kept.push({ name, file });
            return [[name, range]];
          }
          return [];
        },
      );
      // The SD3 package goes into the first section that had an SDS one.
      if (!hasTo && i === 0) {
        entries.push([to, version]);
      }
      if (sorted) entries.sort(([a], [b]) => (a < b ? -1 : 1));
      json[section] = Object.fromEntries(entries);
    });
  }

  if (JSON.stringify(json) === JSON.stringify(JSON.parse(text)))
    return { text, kept };
  const indent = /^[ \t]+(?=")/m.exec(text)?.[0] ?? "  ";
  const newline = text.endsWith("\n") ? "\n" : "";
  return { text: JSON.stringify(json, null, indent) + newline, kept };
}

/** First source file under `dir` matching `pattern`, skipping `node_modules`, `dist` and `.git`. */
export function findUse(dir: string, pattern: RegExp): string | null {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      const found = findUse(path, pattern);
      if (found) return found;
    } else if (
      SOURCE.test(entry.name) &&
      pattern.test(readFileSync(path, "utf8"))
    ) {
      return path;
    }
  }
  return null;
}

/** The `package.json` step of `job`: swaps its SDS packages for SD3, keeping those still used. */
export const swapDependencies =
  (job: Job): Codemod<TypesMap> =>
  (root, options) => {
    const file = root.filename();
    const dir = file.slice(0, file.lastIndexOf("/")) || ".";
    const text = root.root().text();
    // ponytail: a dry run hasn't written the migrated files, so it shows the swap as if every use was migrated.
    const result = rewrite(text, PACKAGES[job], (name) =>
      options.dryRun
        ? null
        : findUse(dir, new RegExp(`${name.replace("/", "\\/")}(?![\\w-])`)),
    );
    for (const { name, file: user } of result.kept)
      warn(
        `${file}:${lineAt(text, text.indexOf(`"${name}"`))}`,
        `\`${name}\` is still used in ${user.slice(dir.length + 1)}, kept it. Remove it once that's migrated`,
      );
    return Promise.resolve(result.text === text ? null : result.text);
  };
