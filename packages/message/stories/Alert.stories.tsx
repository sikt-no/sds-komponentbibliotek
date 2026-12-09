import { NavigateToNextIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { Alert as Component, AlertProps, MessageButton } from "../index";

const meta = preview.type<{ args: AlertProps }>().meta({
  title: "SDS/Components/Message/Alert",
  component: Component,
  subcomponents: { MessageButton },
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

export const Alert = meta.story({
  args: {
    children: "Message",
    variant: "critical",
    callToAction: (
      <MessageButton icon={<NavigateToNextIcon />}>Action</MessageButton>
    ),
  },
});
