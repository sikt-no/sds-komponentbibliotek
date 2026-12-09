import { DateCalendarIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { InputProps, NumberInput } from "../index";

const meta = preview.type<{ args: InputProps }>().meta({
  title: "SDS/Components/Input/Number",
  component: NumberInput,
});

export const Default = meta.story({
  args: {
    label: "Label",
  },
});

export const WithCustomIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <DateCalendarIcon />,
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
    value: "10",
    readOnly: true,
    helpText: "Readonly",
  },
});
