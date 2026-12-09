import preview from "../../../../../apps/storybook/.storybook/preview";

import { TagStatus, TagStatusProps } from "../index";

const meta = preview.type<{ args: TagStatusProps }>().meta({
  title: "SD3/TagStatus",
  component: TagStatus,
  parameters: {
    docs: {
      description: {
        component:
          "Semantic status label with a locked icon per variant. Reach for `TagStatus` when the tag communicates state the user should recognise (success, info, warning, critical). For arbitrary tagging or categorical colours, use `Tag`.",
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
  args: { variant: "info", children: "Info" },
});
