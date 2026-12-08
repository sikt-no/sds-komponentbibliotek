// url=https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=35971-312
// source=https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/packages/design-system/src/Fieldset/index.ts
// component=Fieldset
import figma from "figma";

const instance = figma.selectedInstance;

const size = instance.getEnum("size", {
  Standard: "large",
  Compact: "medium",
});

const showLegend = instance.getBoolean("showLegend");
const showError = instance.getBoolean("showError");

const legend = instance.findInstance("Legend");
const isLegend = legend.type === "INSTANCE";
const label = isLegend ? legend.getString("label") : "";

const showHelper = isLegend && legend.getBoolean("showHelper");
const helper = isLegend ? legend.getString("helper") : "";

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
    <Fieldset size="${size}">${
      showLegend
        ? figma.code`
      <Fieldset.Legend>
        ${label}${tag ?? ""}
      </Fieldset.Legend>`
        : ""
    }${
      showHelper
        ? figma.code`
      <Fieldset.Description>${helper}</Fieldset.Description>`
        : ""
    }
      <Fieldset.Content>
        ${content ?? ""}
      </Fieldset.Content>${
        showError
          ? figma.code`
      <Fieldset.ValidationMessage>${errorText}</Fieldset.ValidationMessage>`
          : ""
      }
    </Fieldset>`,
  imports: ['import { Fieldset } from "@sikt/sd3-design-system";'],
  id: "fieldset",
  metadata: {
    nestable: true,
  },
};
