// url=https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=25912-1616
// source=https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/packages/design-system/src/StatusMessage/index.ts
// component=StatusMessage

import figma from "figma";

const instance = figma.selectedInstance;

const variant = instance.getEnum("variant", {
  Success: "success",
  Critical: "critical",
  Warning: "warning",
  Info: "info",
  Neutral: "neutral",
});

const size = instance.getEnum("size", {
  Standard: "standard",
  Compact: "compact",
});

const showLabel = instance.getBoolean("showLabel");
const label = instance.getString("label");

const showText = instance.getBoolean("showText");
const text = instance.getString("text");

const showSlot = instance.getBoolean("showSlot");
const slot = instance.getSlot("slot");

const dismissable = instance.getBoolean("dismissable");

export default {
  id: "StatusMessage",
  imports: [`import { StatusMessage } from "@sikt/sd3-design-system"`],
  example: figma.code`
    <StatusMessage variant="${variant}" size="${size}">${
      showLabel
        ? figma.code`
      <StatusMessage.Title>${label}</StatusMessage.Title>`
        : null
    }${
      showText
        ? figma.code`
      <StatusMessage.Description>${text}</StatusMessage.Description>`
        : null
    }${
      showSlot
        ? figma.code`
      <StatusMessage.Body>${slot}</StatusMessage.Body>`
        : null
    }${
      dismissable
        ? figma.code`
      <StatusMessage.Dismiss label="{/* TODO: must be filled out */}" />`
        : null
    }
    </StatusMessage>`,
  metadata: {
    nestable: true,
  },
};
