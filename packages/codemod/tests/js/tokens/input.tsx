import tokens from "@sikt/sds-tokens";
import * as sds from "@sikt/sds-tokens";
import "@sikt/sds-tokens/dist/css/tokens.css";

const { color } = tokens;
const other = { tokens: 1 }.tokens;

export const Card = () => (
  <div
    style={{
      color: tokens.color.text.primary.$value,
      padding: sds.default.base.size["s1"].$value,
      margin: tokens.base.size.xxl.$value,
      gap: "var(--sds-space-gap-small)",
      inset: `calc(var(--sds-base-size-m) * -1)`,
      fill: tokens.color.text.on_strong.$value,
    }}
  />
);
