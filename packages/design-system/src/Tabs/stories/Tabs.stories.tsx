import { UserProfileIcon, SettingsIcon } from "@sikt/sds-icons";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Badge } from "../../Badge";
import { Tag } from "../../Tag";
import { Tabs, type TabsProps } from "../index";

const meta = preview.type<{ args: TabsProps }>().meta({
  title: "SD3/Tabs",
  component: Tabs,
  args: { children: null },
  subcomponents: {
    "Tabs.List": Tabs.List,
    "Tabs.Tab": Tabs.Tab,
    "Tabs.Panel": Tabs.Panel,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Horizontal tabs that switch between related panels inside the same context.",
      },
    },
  },
  argTypes: {
    activationMode: {
      control: { type: "radio" },
      options: ["manual", "automatic"],
    },
    children: {
      control: false,
      table: { type: { summary: "ReactNode" } },
    },
  },
});

export const Default = meta.story({
  args: {
    defaultValue: "account",
  },
  render: (args) => (
    <Tabs {...args}>
      <Tabs.List aria-label="Settings">
        <Tabs.Tab value="account">Account</Tabs.Tab>
        <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
        <Tabs.Tab value="language">Language</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="account">Settings for your account.</Tabs.Panel>
      <Tabs.Panel value="notifications">How we notify you.</Tabs.Panel>
      <Tabs.Panel value="language">Language preferences.</Tabs.Panel>
    </Tabs>
  ),
});

export const WithIconAndSlot = meta.story({
  args: {
    defaultValue: "profile",
  },
  render: (args) => (
    <Tabs {...args}>
      <Tabs.List aria-label="Account">
        <Tabs.Tab value="profile">
          <Tabs.Tab.Icon>
            <UserProfileIcon />
          </Tabs.Tab.Icon>
          Profile
        </Tabs.Tab>
        <Tabs.Tab value="messages">
          Messages
          <Tabs.Tab.Slot>
            <Badge>3</Badge>
          </Tabs.Tab.Slot>
        </Tabs.Tab>
        <Tabs.Tab value="settings">
          <Tabs.Tab.Icon>
            <SettingsIcon />
          </Tabs.Tab.Icon>
          Settings
          <Tabs.Tab.Slot>
            <Tag size="compact">New</Tag>
          </Tabs.Tab.Slot>
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="profile">Profile information.</Tabs.Panel>
      <Tabs.Panel value="messages">
        Inbox with three unread messages.
      </Tabs.Panel>
      <Tabs.Panel value="settings">Preferences.</Tabs.Panel>
    </Tabs>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Each `Tabs.Tab` accepts a leading `Tabs.Tab.Icon` and a trailing `Tabs.Tab.Slot` for Badge, Tag, or other inline content.",
      },
    },
  },
});

export const HorizontalScroll = meta.story({
  args: {
    defaultValue: "overview",
  },
  render: (args) => (
    <div style={{ maxWidth: "30rem" }}>
      <Tabs {...args}>
        <div style={{ overflowX: "auto" }}>
          <Tabs.List aria-label="Project sections">
            <Tabs.Tab value="overview">Overview</Tabs.Tab>
            <Tabs.Tab value="specifications">Specifications</Tabs.Tab>
            <Tabs.Tab value="documentation">Documentation</Tabs.Tab>
            <Tabs.Tab value="integrations">Integrations</Tabs.Tab>
            <Tabs.Tab value="history">History</Tabs.Tab>
          </Tabs.List>
        </div>
        <Tabs.Panel value="overview">Project overview.</Tabs.Panel>
        <Tabs.Panel value="specifications">
          Technical specifications.
        </Tabs.Panel>
        <Tabs.Panel value="documentation">Reference documentation.</Tabs.Panel>
        <Tabs.Panel value="integrations">Connected integrations.</Tabs.Panel>
        <Tabs.Panel value="history">Change history.</Tabs.Panel>
      </Tabs>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Prefer few tabs with short labels to avoid overflow. When it can't be avoided, wrap `Tabs.List` in a container with `overflow-x: auto` so users can scroll horizontally.",
      },
    },
  },
});
