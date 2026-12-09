import { InfoIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { TextAreaProps, TextArea } from "../index";

const meta = preview.type<{ args: TextAreaProps }>().meta({
  title: "SDS/Components/Input/TextArea",
  component: TextArea,
});

export const Default = meta.story({
  args: {
    label: "Label",
  },
});

export const WithRows = meta.story({
  args: {
    ...Default.input.args,
    rows: 10,
  },
});

export const WithCustomIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <InfoIcon />,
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
    value: "Value",
    readOnly: true,
    helpText: "Readonly",
  },
});
