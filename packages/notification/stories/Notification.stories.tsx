import preview from "../../../apps/storybook/.storybook/preview";
import { Notification } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Notification",
  component: Notification,
});

export const Default = meta.story({
  args: {
    count: 10,
    maxCount: 9,
  },
});

export const WithoutCount = meta.story({
  args: {},
});
