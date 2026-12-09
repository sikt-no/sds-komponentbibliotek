import preview from "../../../apps/storybook/.storybook/preview";
import { FormField, FormFieldProps } from "../index";

const meta = preview.type<{ args: FormFieldProps }>().meta({
  title: "SDS/Components/Form/FormField",
  component: FormField,
});

export const Default = meta.story({
  args: {
    label: "Label",
    htmlFor: "input",
    children: <input id="input" />,
  },
});

export const WithHelpText = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
    helpTextId: "input-help-text",
    children: <input id="input" aria-describedby="input-help-text" />,
  },
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
    helpTextId: "input-help-text",
    errorText: "Error: Message",
    errorTextId: "input-error-text",
    children: (
      <input
        id="input"
        aria-describedby="input-help-text input-error-text"
        aria-invalid
        aria-errormessage="input-error-text"
      />
    ),
  },
});

export const WithPostLabelSlot = meta.story({
  args: {
    ...Default.input.args,
    postLabelSlot: <button>Action</button>,
    children: <input id="input" aria-describedby="input-help-text" />,
  },
});
