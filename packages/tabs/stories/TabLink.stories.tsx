import preview from "../../../apps/storybook/.storybook/preview";
import { InfoIcon } from "../../icons/index";
import { TagStatus } from "../../tag/index";
import { TabLink, TabLinkProps } from "../index";

const meta = preview.type<{ args: TabLinkProps }>().meta({
  title: "SDS/Components/Tabs/TabLink",
  component: TabLink,
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

export const Default = meta.story({
  args: {
    children: "Tab Link",
    href: "#link",
    isSelected: true,
  },
});

export const WithIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <InfoIcon />,
  },
});

export const WithTag = meta.story({
  args: {
    ...Default.input.args,
    children: (
      <>
        Tab Link
        <TagStatus>Status</TagStatus>
      </>
    ),
  },
});
