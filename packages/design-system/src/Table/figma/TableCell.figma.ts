// url=https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=2044-7845
// source=https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/packages/design-system/src/Table/index.ts
// component=Table.Cell
import figma from "figma";

const instance = figma.selectedInstance;

// Figma `variant` conflates alignment with a `Placeholder` content bucket.
// Per SPEC, `Placeholder` is not a code variant — only Left/Right aligned map.
const align = instance.getEnum("variant", {
  "Left aligned": "left",
  "Right aligned": "right",
});
const size = instance.getEnum("size", {
  Standard: "standard",
  Compact: "compact",
});
const showCellText = instance.getBoolean("showCellText");
const cellLabel = instance.getString("cellLabel");
const cellText = instance.getString("cellText");

export default {
  id: "Table.Cell",
  imports: [`import { Table } from "@sikt/sd3-design-system";`],
  example: figma.code`
    <Table.Cell align="${align}" size="${size}">
      <Table.CellLabel>${cellLabel}</Table.CellLabel>${
        showCellText
          ? figma.code`
      <Table.CellText>${cellText}</Table.CellText>`
          : ""
      }
    </Table.Cell>`,
  metadata: {
    nestable: true,
  },
};
