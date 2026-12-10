import type { Meta, StoryObj } from "@storybook/react-vite";
import { Surface, type SurfaceProps } from "../index";
import "./Surface.stories.css";

const meta: Meta<SurfaceProps> = {
  title: "SD3/Surface",
  component: Surface,
  parameters: {
    docs: {
      description: {
        component:
          "Container that paints the right background for its depth. Drop one in and it uses `surface-1`; nest another and it alternates to `surface-2`, and so on. Set `variant` to start a fresh chain in the chosen palette. Components that aren't themselves a Surface can read `--sd3-surface-next-bg` (with a `--sd3-color-surface-default-1` fallback) to auto-match the level below.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="sd3-surface-story">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<SurfaceProps>;

export const Default: Story = {
  render: (args) => <Surface {...args}>Level 1 — surface-default-1</Surface>,
};

export const Nested: Story = {
  render: (args) => (
    <Surface {...args}>
      Level 1
      <Surface>
        Level 2 — alternates to surface-default-2
        <Surface>Level 3 — cycles back to surface-default-1</Surface>
      </Surface>
    </Surface>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Nesting is detected in pure CSS, so SSR paints the right colour on the first render.",
      },
    },
  },
};

export const MaxNesting: Story = {
  render: (args) => (
    <Surface {...args}>
      Level 1 — surface-default-1
      <Surface>
        Level 2 — surface-default-2
        <Surface>
          Level 3 — surface-default-1
          <Surface>
            Level 4 — surface-default-2
            <Surface>Level 5 — surface-default-1</Surface>
          </Surface>
        </Surface>
      </Surface>
    </Surface>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The CSS covers five levels of alternation. Nesting deeper than this keeps rendering level 5's background instead of continuing to cycle.",
      },
    },
  },
};

export const BrandVariant: Story = {
  args: { variant: "brand" },
  render: (args) => (
    <Surface {...args}>
      Brand level 1 — surface-brand-1
      <Surface>Nested inherits the brand chain → surface-brand-2</Surface>
    </Surface>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Setting `variant` resets the chain to level 1 of that palette. Descendants without an explicit variant keep cycling within it.",
      },
    },
  },
};
