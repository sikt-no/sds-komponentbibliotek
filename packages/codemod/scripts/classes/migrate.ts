import type { Codemod, Edit, SgRoot, TypesMap } from "codemod:ast-grep";
import { location, warn } from "../shared.ts";
import {
  hasMapped,
  migrateClasses,
  migrateSelectors,
  renameClasses,
  renderAttr,
} from "./map.ts";
import {
  existingAttrs,
  expressionPieces,
  helpers,
  jsxPieces,
  quoted,
  removeArg,
  returnExpression,
  type Target,
} from "./pieces.ts";

/**
 * SDS typography and screen reader classes → SD3 (`scripts/classes/map.ts`).
 * - CSS: selectors.
 * - HTML/Vue/Astro: static `class` values get SD3 classes plus data attributes on the same element.
 * - JSX (`className` or `class`): the same, following strings through `{"…"}`, templates,
 *   `clsx(…)`-like calls, `cond && …`, ternaries and `const` variables. Data attributes of
 *   conditional classes get the same condition: `data-is={noIcon ? "hide-icon" : undefined}`.
 *   Anything else (`||`, props, functions) is left alone and flagged.
 * - Class helpers (`const getClassName = () => clsx("sds-…")`): their classes are rewritten here,
 *   after `helpers.ts` added the data attributes to the elements that call them.
 * - Selectors in `<style>` and strings (`querySelector`) are rewritten, `sds-screen-reader-only` is renamed anywhere.
 */

/**
 * HTML inside JS strings, e.g. `'<a class="sds-typography-link">'`: `class="…"` is migrated and the
 * data attributes follow it in the same string, with the same (possibly escaped) quotes.
 */
function htmlInStrings(root: SgRoot): Edit[] {
  const strings = { any: [{ kind: "string" }, { kind: "template_string" }] };
  return root
    .root()
    .findAll({
      rule: {
        ...strings,
        regex: "class=",
        not: {
          any: [
            { inside: { kind: "jsx_attribute", stopBy: "end" } },
            // Only the innermost string, so nested templates don't get overlapping edits.
            { has: { ...strings, regex: "class=", stopBy: "end" } },
          ],
        },
      },
    })
    .flatMap((string) => {
      const text = string.text();
      const next = text.replace(
        /\bclass=(\\?["'])(.*?)\1/g,
        (match, q: string, value: string) => {
          const result = migrateClasses([{ text: value }]);
          if (!result) return match;
          if ("conflict" in result) {
            warn(
              location(root, string),
              `classes need both ${result.conflict}, migrate manually`,
            );
            return match;
          }
          const attrs = result.attrs.map((a) => renderAttr(a, q));
          const classAttr = result.texts[0]
            ? [`class=${q}${result.texts[0]}${q}`]
            : [];
          return [...classAttr, ...attrs].join(" ");
        },
      );
      return next === text ? [] : [string.replace(next)];
    });
}

/**
 * Class helpers, step 2 of 2: rewrites the classes a named function returns, e.g.
 * `const getMenuLinkClassName = () => clsx("sds-typography-link", …)`. `helpers.ts` already added
 * the data attributes where it's called as `className={getMenuLinkClassName(…)}`.
 * Helpers with conditional SDS classes stay as they are and are flagged.
 */
function helperEdits(root: SgRoot): Edit[] {
  return helpers(root.root()).flatMap(({ name, fn }) => {
    const returned = returnExpression(fn);
    const pieces = returned
      ? expressionPieces(returned, [], null, true)
      : "unsupported";
    if (
      pieces === "unsupported" ||
      pieces.some((p) => p.cond?.length && hasMapped(p.text))
    )
      return [];
    const result = migrateClasses(pieces);
    if (!result || "conflict" in result) return [];
    warn(
      location(root, fn),
      `\`${name}()\` now returns SD3 classes. Where it's used as \`className={${name}(…)}\` the element got ${result.attrs.map((a) => `\`${renderAttr(a)}\``).join(" ")}, add them anywhere else its result is used`,
    );
    return pieces.map((t, i) =>
      t.removable && !result.texts[i]
        ? removeArg(t.removable)
        : t.node.replace(t.wrap(result.texts[i])),
    );
  });
}

const codemod: Codemod<TypesMap> = (root, options) => {
  const text = root.root().text();
  // jssg passes e.g. "Css"/"Tsx", so compare case-insensitively.
  const language = options.language.toLowerCase();
  if (language === "css") {
    const next = migrateSelectors(text);
    return Promise.resolve(next === text ? null : next);
  }

  const jsx = language === "tsx";
  const rootNode = root.root();
  const edits: Edit[] = [];
  for (const attr of rootNode.findAll({
    rule: jsx ? { kind: "jsx_attribute" } : { kind: "attribute" },
  })) {
    // A bare attribute (`<input disabled>`) has no value node.
    const named = attr.children().filter((c) => c.isNamed());
    const name = named.at(0)?.text() ?? "";
    const value = named.at(1);
    if (!value || !(jsx ? ["className", "class"] : ["class"]).includes(name))
      continue;

    let targets: Target[] | "unsupported";
    if (jsx) targets = jsxPieces(value);
    else
      // HTML `"…"`/`'…'`. Unquoted values have no quotes to keep.
      targets = /^(["']).*\1$/s.test(value.text()) ? [quoted(value)] : [];
    if (targets === "unsupported" || !targets.length) continue;

    const result = migrateClasses(targets);
    if (!result) continue;
    if ("conflict" in result) {
      warn(
        location(root, attr),
        `classes need both ${result.conflict}, migrate manually`,
      );
      continue;
    }
    const existing = existingAttrs(attr);
    const clash = result.attrs.find(([k]) => existing.has(k));
    if (clash) {
      warn(
        location(root, attr),
        `element already has \`${clash[0]}\`, migrate manually`,
      );
      continue;
    }

    const added = result.attrs.map((a) => ` ${renderAttr(a)}`).join("");
    // A plain `class="sds-typography-link__icon"` that becomes empty goes, only the attributes stay.
    if (targets.length === 1 && targets[0].node === value && !result.texts[0]) {
      edits.push(attr.replace(added.trimStart()));
      continue;
    }
    targets.forEach((t, i) => {
      if (t.removable && !result.texts[i]) edits.push(removeArg(t.removable));
      else edits.push(t.node.replace(t.wrap(result.texts[i])));
    });
    const end = attr.range().end.index;
    edits.push({ startPos: end, endPos: end, insertedText: added });
  }

  if (jsx) edits.push(...htmlInStrings(root), ...helperEdits(root));

  // A `const` shared by several elements gets the same piece edits once per element.
  const unique = [
    ...new Map(
      edits.map((e) => [`${e.startPos}:${e.endPos}:${e.insertedText}`, e]),
    ).values(),
  ].sort((a, b) => a.startPos - b.startPos || a.endPos - b.endPos);
  const edited = unique.length ? rootNode.commitEdits(unique) : text;
  const next = renameClasses(migrateSelectors(edited, false));
  return Promise.resolve(next === text ? null : next);
};

export default codemod;
