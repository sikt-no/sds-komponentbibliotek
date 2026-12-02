/**
 * SDS utility classes → SD3 classes and data attributes.
 * Typography: `packages/core/src/typography.css` → `@sikt/sd3-design-system` `src/Typography`.
 * Screen reader: `packages/core/src/screen-reader.css` → `src/css/visually-hidden.css`.
 * Classes not listed here (`--strong`, `--code`, `blockquote`, …) have no SD3 equivalent and are flagged.
 */

interface Target {
  classes: string[];
  attrs: Record<string, string>;
}

const typography = (attrs: Record<string, string>): Target => ({
  classes: ["sd3-typography"],
  attrs,
});

const SIZES: Record<string, string> = {
  xxs: "xxs",
  xs: "xs",
  s: "sm",
  m: "md",
  l: "lg",
  xl: "xl",
  xxl: "xxl",
};

export const MAP: Partial<Record<string, Target>> = {
  ...Object.fromEntries(
    ["editorial", "application"].flatMap((variant) =>
      Object.entries(SIZES).map(([sds, size]) => [
        `sds-typography-${variant}-headline--${sds}`,
        typography({ "data-variant": variant, "data-size": size }),
      ]),
    ),
  ),
  "sds-typography-body": typography({ "data-variant": "body" }),
  "sds-typography-body--s": typography({
    "data-variant": "body",
    "data-size": "sm",
  }),
  "sds-typography-body--l": typography({
    "data-variant": "body",
    "data-size": "lg",
  }),
  "sds-typography-body--xl": typography({
    "data-variant": "body",
    "data-size": "xl",
  }),
  "sds-typography-label": typography({ "data-variant": "label" }),
  "sds-typography-label--l": typography({
    "data-variant": "label",
    "data-size": "lg",
  }),
  "sds-typography-overline": typography({ "data-variant": "overline" }),
  "sds-typography-link": typography({ "data-variant": "link" }),
  "sds-typography-link--external": typography({
    "data-variant": "link",
    "data-is": "external",
  }),
  "sds-typography-link--no-icon": typography({
    "data-variant": "link",
    "data-is": "hide-icon",
  }),
  "sds-typography-link__icon": { classes: [], attrs: { "data-part": "icon" } },
  "sds-screen-reader-only": { classes: ["sd3-visually-hidden"], attrs: {} },
  // `""` is a bare attribute: `<span data-focusable>`, `[data-focusable]`.
  "sds-screen-reader-only--focusable": {
    classes: ["sd3-visually-hidden"],
    attrs: { "data-focusable": "" },
  },
};

/** Markup only: SD3 places link icons by DOM order, so the position modifiers just go. */
const DROPPED = new Set([
  "sds-typography-link__icon--left",
  "sds-typography-link__icon--right",
]);

const isMapped = (c: string) => c in MAP || DROPPED.has(c);

/** Whether `text` contains a class this codemod migrates. */
export const hasMapped = (text: string) =>
  (text.match(/(?<![\w-])sds-[a-z0-9_-]+(?![\w-])/g) ?? []).some(isMapped);

/**
 * Class text of an element: a whole string, or the literal text of a template between `${…}`.
 * `open` marks ends that touch a `${…}`: a class there, like the `sds-typography-body--` of
 * `sds-typography-body--${size}`, isn't whole and is left alone.
 * `cond` are the JS conditions the text is applied under, e.g. `["noIcon"]` for
 * `noIcon && "…"`. Empty or missing: always applied.
 */
export interface Piece {
  text: string;
  open?: { start: boolean; end: boolean };
  cond?: string[];
}

/** An attribute value: a plain string, or a JS expression when it depends on a condition. */
export type AttrValue = { value: string } | { expr: string };

/** Renders the parts of a condition joined with `&&`, in parentheses where needed. */
const joinCond = (parts: string[]) =>
  parts.map((p) => (/^!?[\w$.]+$/.test(p) ? p : `(${p})`)).join(" && ");

/** `a` → `!a`, `a.b` → `!a.b`, `!a` → `a`, `a || b` → `!(a || b)`. */
export const negate = (cond: string) =>
  /^![\w$.]+$/.test(cond)
    ? cond.slice(1)
    : /^[\w$.]+$/.test(cond)
      ? `!${cond}`
      : `!(${cond})`;

/** Whether `inner` holds whenever `outer` does: `outer`'s conditions are a prefix of `inner`'s. */
const covers = (outer: string[], inner: string[]) =>
  outer.length <= inner.length && outer.every((c, i) => c === inner[i]);

/**
 * Migrates the classes of one element, given as pieces: new text per piece plus the data attributes
 * for the element. An attribute whose classes are conditional becomes an expression, e.g.
 * `data-is={noIcon ? "hide-icon" : undefined}`. Returns null when nothing changes, and `conflict`
 * when classes that are always applied disagree on an attribute.
 */
export function migrateClasses(
  pieces: Piece[],
):
  | { texts: string[]; attrs: [string, AttrValue][] }
  | { conflict: string }
  | null {
  const whole = (piece: Piece, token: string, index: number) => {
    const atStart = piece.open?.start === true && index === 0;
    const atEnd =
      piece.open?.end === true && index + token.length === piece.text.length;
    return !atStart && !atEnd;
  };
  const tokens = pieces.flatMap((p) =>
    [...p.text.matchAll(/\S+/g)]
      .filter((m) => whole(p, m[0], m.index))
      .map((m) => ({ token: m[0], cond: p.cond ?? [] })),
  );
  if (!tokens.some((t) => isMapped(t.token))) return null;

  // Every value each attribute can get, with its condition, in source order.
  const entries = new Map<string, { cond: string[]; value: string }[]>();
  const add = (k: string, cond: string[], value: string) => {
    if (!entries.has(k)) entries.set(k, []);
    entries.get(k)?.push({ cond, value });
  };
  for (const { token, cond } of tokens)
    for (const [k, v] of Object.entries(MAP[token]?.attrs ?? {}))
      add(k, cond, v);
  // SD3 body text needs a size, SDS' plain `sds-typography-body` was the medium one.
  for (const { cond, value } of entries.get("data-variant") ?? []) {
    const sized = (entries.get("data-size") ?? []).some(
      (e) => e.cond.join() === cond.join(),
    );
    if (value === "body" && !sized) add("data-size", cond, "md");
  }

  const attrs: [string, AttrValue][] = [];
  for (const [k, list] of entries) {
    const always = [
      ...new Set(list.filter((e) => !e.cond.length).map((e) => e.value)),
    ];
    // The default body size is only a fallback for an explicit one.
    const fallback =
      k === "data-size" && always.length > 1
        ? always.filter((v) => v !== "md")
        : always;
    if (fallback.length > 1)
      return { conflict: fallback.map((v) => `${k}="${v}"`).join(" and ") };
    const clash = list.find((e) =>
      list.some(
        (o) =>
          o.cond.length &&
          o.cond.join() === e.cond.join() &&
          o.value !== e.value,
      ),
    );
    if (clash)
      return {
        conflict: [
          ...new Set(
            list
              .filter((o) => o.cond.join() === clash.cond.join())
              .map((o) => `${k}="${o.value}"`),
          ),
        ].join(" and "),
      };
    // Skip values already given under the same or a broader condition.
    const conditional = list.filter(
      (e, i) =>
        e.cond.length &&
        e.value !== fallback[0] &&
        !list.some(
          (o, j) =>
            o.value === e.value &&
            covers(o.cond, e.cond) &&
            (o.cond.length < e.cond.length || j < i),
        ),
    );
    if (!conditional.length) {
      attrs.push([k, { value: fallback[0] }]);
      continue;
    }
    const otherwise = fallback.length
      ? JSON.stringify(fallback[0])
      : "undefined";
    attrs.push([
      k,
      {
        expr: conditional.reduceRight(
          (rest, e) =>
            `${joinCond(e.cond)} ? ${JSON.stringify(e.value)} : ${rest}`,
          otherwise,
        ),
      },
    ]);
  }

  // A class like `sd3-typography` is written once, unless only a narrower condition has it.
  const emitted: { cls: string; cond: string[] }[] = [];
  const order = pieces
    .map((p, i) => i)
    .sort(
      (a, b) =>
        (pieces[a].cond?.length ?? 0) - (pieces[b].cond?.length ?? 0) || a - b,
    );
  const texts: string[] = new Array<string>(pieces.length);
  for (const i of order) {
    const p = pieces[i];
    const cond = p.cond ?? [];
    const text = p.text.replace(/\S+/g, (token, index: number) => {
      if (!whole(p, token, index)) return token;
      if (DROPPED.has(token)) return "";
      const target = MAP[token];
      if (!target) return token;
      const write = target.classes.filter(
        (cls) => !emitted.some((e) => e.cls === cls && covers(e.cond, cond)),
      );
      write.forEach((cls) => emitted.push({ cls, cond }));
      return write.join(" ");
    });
    // Tidy spaces left by removed classes, but keep a space that separates a class from `${…}`.
    const tidy = text.replace(/\s{2,}/g, " ");
    texts[i] = p.open ? tidy : tidy.trim();
  }
  return { texts, attrs };
}

/** Renders an attribute for JSX (`k="v"`, `k={expr}`) or HTML (only plain values). */
export const renderAttr = ([k, v]: [string, AttrValue], quote = '"') =>
  "expr" in v
    ? `${k}={${v.expr}}`
    : v.value === ""
      ? k
      : `${k}=${quote}${v.value}${quote}`;

/**
 * CSS selectors: `.sds-typography-body--s` → `.sd3-typography[data-variant="body"][data-size="sm"]`.
 * `quote: false` for selectors inside JS strings or markup: the values are plain identifiers, and
 * unquoted they can't clash with the string's own quotes.
 */
export const migrateSelectors = (css: string, quote = true) =>
  css.replace(/\.(sds-[a-z0-9_-]+)(?![\w-])/g, (match, name: string) => {
    const target = MAP[name];
    if (!target) return match;
    return (
      target.classes.map((c) => `.${c}`).join("") +
      Object.entries(target.attrs)
        .map(([k, v]) =>
          v === "" ? `[${k}]` : quote ? `[${k}="${v}"]` : `[${k}=${v}]`,
        )
        .join("")
    );
  });

/**
 * Class-only renames in any text, e.g. `clsx("sds-screen-reader-only")` → `clsx("sd3-visually-hidden")`.
 * Not `--focusable`: it needs `data-focusable` on the element, which `migrate.ts` only adds where the class is always applied.
 */
export const renameClasses = (text: string) =>
  text.replace(
    /(?<![\w.-])sds-screen-reader-only(?![\w-])/g,
    "sd3-visually-hidden",
  );
