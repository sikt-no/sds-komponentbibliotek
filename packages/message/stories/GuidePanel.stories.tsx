import preview from "../../../apps/storybook/.storybook/preview";
import { GuidePanel as Component, GuidePanelProps } from "../index";

const meta = preview.type<{ args: GuidePanelProps }>().meta({
  title: "SDS/Components/Message/Guide Panel",
  component: Component,
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

export const GuidePanel = meta.story({
  args: {
    children: "Message",
    variant: "info",
  },
});
