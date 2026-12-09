import preview from "../../../apps/storybook/.storybook/preview";
import { HelpText } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Form/HelpText",
  component: HelpText,
});

export const Default = meta.story({
  args: {
    children: "Helpful text",
  },
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    children: "Error: Message",
    error: true,
  },
});
