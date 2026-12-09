import { UserProfileCircleIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { InputProps, PasswordInput } from "../index";

const meta = preview.type<{ args: InputProps }>().meta({
  title: "SDS/Components/Input/Password",
  component: PasswordInput,
});

export const Default = meta.story({
  args: {
    label: "Label",
  },
});

export const WithCustomIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <UserProfileCircleIcon />,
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
