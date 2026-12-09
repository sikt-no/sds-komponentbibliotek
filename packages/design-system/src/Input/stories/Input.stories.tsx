import preview from "../../../../../apps/storybook/.storybook/preview";
import { Input, type InputProps } from "../index";

const meta = preview.type<{ args: InputProps }>().meta({
  title: "SD3/Input",
  component: Input,
  args: {
    "aria-label": "Organization",
  },
});

export const Default = meta.story();

export const Disabled = meta.story({
  args: {
    disabled: true,
  },
});

export const ReadOnly = meta.story({
  args: {
    readOnly: true,
    defaultValue: "Sikt",
  },
});

export const Error = meta.story({
  args: {
    "aria-invalid": true,
    defaultValue: "Sikt",
  },
});
