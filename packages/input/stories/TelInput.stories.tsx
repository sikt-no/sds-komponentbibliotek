import { AdjustSettingsIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { InputProps, TelInput } from "../index";

const meta = preview.type<{ args: InputProps }>().meta({
  title: "SDS/Components/Input/Tel",
  component: TelInput,
});

export const Default = meta.story({
  args: {
    label: "Label",
  },
});

export const WithCustomIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <AdjustSettingsIcon />,
  },
});

export const WithHelpText = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
  },
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
    errorText: "Error: Message",
  },
});

export const Readonly = meta.story({
  args: {
    ...Default.input.args,
    value: "012345678",
    readOnly: true,
    helpText: "Readonly",
  },
});
