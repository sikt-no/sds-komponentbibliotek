import { Header } from "@sikt/sds-header";
import preview from "../../../apps/storybook/.storybook/preview";
import "@sikt/sds-header/dist/index.css";
import {
  ApplicationStatus as Component,
  ApplicationStatusProps,
} from "../index";

const meta = preview.type<{ args: ApplicationStatusProps }>().meta({
  title: "SDS/Components/Message/Application Status",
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

export const ApplicationStatus = meta.story({
  args: {
    children: "Message",
    variant: "info",
  },
});

export const ApplicationStatusWithHeader = meta.story({
  args: {
    children: "Message",
    variant: "info",
  },
  render: (args) => <Header applicationStatus={<Component {...args} />} />,
});
