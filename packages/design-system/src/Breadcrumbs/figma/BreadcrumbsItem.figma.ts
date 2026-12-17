// url=https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=27792-3602
// source=https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/packages/design-system/src/Breadcrumbs/index.ts
// component=Breadcrumbs.Item

import figma from "figma";

const instance = figma.selectedInstance;
const text = instance.getString("text");

export default {
  id: "Breadcrumbs.Item",
  imports: [`import { Breadcrumbs } from "@sikt/sd3-design-system"`],
  example: figma.code`
    <Breadcrumbs.Item href="#">${text}</Breadcrumbs.Item>`,
  metadata: { nestable: true },
};
