import preview from "../../../../../apps/storybook/.storybook/preview";

import { InlineMessage, InlineMessageProps } from "../index";

const meta = preview.type<{ args: InlineMessageProps }>().meta({
  title: "SD3/InlineMessage",
  component: InlineMessage,
  parameters: {
    docs: {
      description: {
        component:
          "Short feedback message shown next to a form field or action.",
      },
    },
  },
  argTypes: {
    children: {
      control: { type: "text" },
      table: { type: { summary: "ReactNode" } },
    },
  },
});

export const Default = meta.story({
  args: { children: "Inline message" },
});

export const Wrapping = meta.story({
  args: {
    children:
      "Passordet må være minst 12 tegn og inneholde både store og små bokstaver, tall og et spesialtegn.",
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "20rem" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story: "Wrapped lines flow under the text, not the icon.",
      },
    },
  },
});
