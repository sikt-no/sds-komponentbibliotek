// url=https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=35971-770
// source=https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/packages/design-system/src/Field/index.ts
// component=Field
import figma from "figma";

const instance = figma.selectedInstance;

const size = instance.getEnum("size", {
  Standard: "large",
  Compact: "medium",
});

const showLabel = instance.getBoolean("showLegend");
const showError = instance.getBoolean("showError");

const legend = instance.findInstance("Legend");
const isLegend = legend.type === "INSTANCE";
const label = isLegend ? legend.getString("label") : "";

const showHelper = isLegend && legend.getBoolean("showHelper");
const helper = isLegend ? legend.getString("helper") : "";

const readOnly = isLegend && legend.getBoolean("showLocked");

const tag =
  isLegend && legend.getBoolean("showTag")
    ? (legend.getSlot("tagStandard") ?? legend.getSlot("tagCompact"))
    : undefined;

const content = instance.getSlot("slot");

const message = instance.findInstance("InlineMessage");
const errorText =
  message.type === "INSTANCE" ? message.getString("labelText") : "";

export default {
  example: figma.code`
    <Field size="${size}" ${figma.helpers.react.renderProp("readOnly", readOnly)}>${
      showLabel
        ? figma.code`
      <Field.Label>
        ${label}${tag ?? ""}
      </Field.Label>`
        : ""
    }${
      showHelper
        ? figma.code`
      <Field.Description>${helper}</Field.Description>`
        : ""
    }
      ${content ?? ""}${
        showError
          ? figma.code`
      <Field.ValidationMessage>${errorText}</Field.ValidationMessage>`
          : ""
      }
    </Field>`,
  imports: ['import { Field } from "@sikt/sd3-design-system";'],
  id: "field",
  metadata: {
    nestable: true,
  },
};
