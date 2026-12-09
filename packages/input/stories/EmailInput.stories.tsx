import { SettingsIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { EmailInput, InputProps } from "../index";

const meta = preview.type<{ args: InputProps }>().meta({
  title: "SDS/Components/Input/Email",
  component: EmailInput,
});

export const Input = meta.story({
  args: {
    label: "Label",
  },
});

export const WithCustomIcon = meta.story({
  args: {
    ...Input.input.args,
    icon: <SettingsIcon />,
  },
});

export const WithHelpText = meta.story({
  args: {
    ...Input.input.args,
    helpText: "Helpful text",
  },
});

export const WithError = meta.story({
  args: {
    ...Input.input.args,
    helpText: "Helpful text",
    errorText: "Error: Message",
  },
});

export const Readonly = meta.story({
  args: {
    ...Input.input.args,
    value: "example@sikt.no",
    readOnly: true,
    helpText: "Readonly",
  },
});
