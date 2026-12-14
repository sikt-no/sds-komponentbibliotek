import { useRef } from "react";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Button } from "../../Button";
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

export const WithRef = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Attach a `ref` to call imperative DOM methods like `focus()` or `select()`.",
      },
    },
  },
  render: function WithRefStory(args) {
    const inputRef = useRef<HTMLInputElement>(null);
    return (
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "end" }}>
        <Input {...args} ref={inputRef} />
        <Button onClick={() => inputRef.current?.focus()}>Fokuser</Button>
      </div>
    );
  },
});
