// url=https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=26731-8322
// source=https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/packages/design-system/src/Table/index.ts
// component=Table.Header
import figma from "figma";

const instance = figma.selectedInstance;

const align = instance.getEnum("alignment", {
  Left: "left",
  Right: "right",
});
const size = instance.getEnum("size", {
  Standard: "standard",
  Compact: "compact",
});
const showIcon = instance.getBoolean("showIcon");
const icon = instance.getInstanceSwap("icon");
const heading = instance.getString("heading");

export default {
  id: "Table.Header",
  imports: [`import { Table } from "@sikt/sd3-design-system";`],
  example: figma.code`
    <Table.Header align="${align}" size="${size}">
      ${heading}${
        showIcon
          ? figma.code`
      <Table.HeaderIcon>${icon}</Table.HeaderIcon>`
          : ""
      }
    </Table.Header>`,
  metadata: {
    nestable: true,
  },
};
