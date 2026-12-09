import preview from "../../../apps/storybook/.storybook/preview";
import { Label, LabelProps } from "../index";

const meta = preview.type<{ args: LabelProps }>().meta({
  title: "SDS/Components/Form/Label",
  component: Label,
});

export const Default = meta.story({
  args: {
    text: "Label",
    htmlFor: "input",
  },
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    error: true,
  },
});

export const WithChildren = meta.story({
  args: {
    ...Default.input.args,
    children: <div>AAA</div>,
  },
});
