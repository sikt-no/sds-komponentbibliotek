// url=https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=27792-3882
// source=https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/packages/design-system/src/Breadcrumbs/index.ts
// component=Breadcrumbs

import figma from "figma";

const instance = figma.selectedInstance;
const screen = instance.getEnum("screen", {
  "Large / Medium": "largeMedium",
  Small: "small",
});

const size = instance.getEnum("size", {
  Standard: "standard",
  Compact: "compact",
});

const slotStandard = instance.getSlot("slotStandard");
const slotCompact = instance.getSlot("slotCompact");
const slot = size === "compact" ? slotCompact : slotStandard;

const home = instance.findInstance("Home")?.executeTemplate().example;
const level1 = instance.findInstance("Level 1")?.executeTemplate().example;
const middleItems = slot?.connectedInstances.map(
  (child) => child.executeTemplate().example,
);
const currentPage = instance
  .findInstance("Current page")
  ?.executeTemplate().example;

const back = instance.findInstance(".Breadcrumb atoms");
const backText = back?.type === "INSTANCE" ? back.getString("text") : "";

export default {
  id: "Breadcrumbs",
  imports:
    screen === "small"
      ? [
          `import { Link } from "@sikt/sd3-design-system"`,
          `import { NavigateToPreviousIcon } from "@sikt/sds-icons"`,
        ]
      : [`import { Breadcrumbs } from "@sikt/sd3-design-system"`],
  example:
    screen === "small"
      ? figma.code`
    <Link href="#">
      <Link.Icon>
        <NavigateToPreviousIcon />
      </Link.Icon>
      ${backText}
    </Link>`
      : figma.code`
    <Breadcrumbs size="${size}" aria-label="{/* TODO: must be filled out */}">
      ${home}
      ${level1}
      ${middleItems}
      ${currentPage}
    </Breadcrumbs>`,
  metadata: { nestable: true },
};
