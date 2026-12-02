import tokens from "@sikt/sd3-design-tokens";
import * as sds from "@sikt/sd3-design-tokens";
import "@sikt/sd3-design-tokens/dist/css/index.css";

const { color } = tokens;
const other = { tokens: 1 }.tokens;

export const Card = () => (
  <div
    style={{
      color: tokens.color.text.primary.$value,
      padding: sds.default.space.component["400"].$value,
      margin: tokens.base.size.xxl.$value,
      gap: "var(--sd3-space-component-300)",
      inset: `calc(var(--sd3-space-component-600) * -1)`,
      fill: tokens.color.text["on-strong"].$value,
    }}
  />
);
