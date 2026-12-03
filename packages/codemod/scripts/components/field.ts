import type { Attr, Node } from "../jsx.ts";
import { asChild, asyncOf, condition } from "../jsx.ts";

/** Helpers for SDS form components whose label, help and error text move to an SD3 `Field`. */

/** Props that go on the `Field` wrapper, or become its children. */
export const FIELD = new Set([
  "label",
  "helpText",
  "errorText",
  "className",
  "id",
]);

/**
 * `label`, `helpText` and `errorText` as `Field.Label`, `Field.Description` and `Field.ValidationMessage`.
 * A dynamic help or error text renders only when it's set, as in SDS.
 */
export function fieldChildren(byName: Map<string | null, Attr>, field: string) {
  const child = (key: string, part: string, always: boolean) => {
    const v = byName.get(key)?.value;
    if (!v) return "";
    const content = asChild(v);
    const inner = `<${field}.${part}>${content}</${field}.${part}>`;
    return always || v.is("string") || !content.startsWith("{")
      ? inner
      : `{${condition(content.slice(1, -1))} && ${inner}}`;
  };
  return {
    label: child("label", "Label", true),
    help: child("helpText", "Description", false),
    error: child("errorText", "ValidationMessage", false),
  };
}

/**
 * SDS `onChange(event, value)` as a native `onChange(event)`, or null if it already is one.
 * `(e, v) => body` → `(e) => { const v = e.target.value; … }`, anything else is called with `event.target.value`.
 */
export function nativeOnChange(
  handler: Node,
  property: "value" | "checked" = "value",
): string | null {
  const fn = handler.is("arrow_function") || handler.is("function_expression");
  const params = fn
    ? (handler.field("parameters") as Node | null)
        ?.children()
        .filter((c) => c.isNamed())
    : null;
  if (fn && (params?.length ?? 1) < 2) return null;
  const [event, value] = (params ?? []).map((p) =>
    p.is("required_parameter") ? (p.field("pattern") as Node | null) : p,
  );
  const body: Node | null = handler.field("body");
  if (
    handler.is("arrow_function") &&
    params?.length === 2 &&
    event?.is("identifier") &&
    value?.is("identifier") &&
    body
  ) {
    const declare = `const ${value.text()} = ${event.text()}.target.${property};`;
    const block = body.is("statement_block")
      ? `{ ${declare} ${body.text().slice(1).trim()}`
      : `{ ${declare} return ${body.text()}; }`;
    return `onChange={${asyncOf(handler)}(${event.text()}) => ${block}}`;
  }
  const call =
    handler.is("identifier") || handler.is("member_expression")
      ? handler.text()
      : `(${handler.text()})`;
  return `onChange={(event) => ${call}(event, event.target.${property})}`;
}
