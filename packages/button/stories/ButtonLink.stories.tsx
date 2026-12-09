import preview from "../../../apps/storybook/.storybook/preview";
import {
  NavigateToNextIcon,
  NavigateToPreviousIcon,
  AlertIcon,
  EmailIcon,
  MessageIcon,
  FeedbackIcon,
} from "../../icons/index";
import { Notification } from "../../notification/index";
import { ButtonLink, ButtonLinkProps } from "../index";
import "../../notification/dist/index.css";

const meta = preview.type<{ args: ButtonLinkProps }>().meta({
  title: "SDS/Components/Button/Link",
  component: ButtonLink,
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
  args: { children: "Button Link", href: "#link" },
});

export const IconRight = meta.story({
  args: {
    ...Default.input.args,
    icon: <NavigateToNextIcon />,
  },
});

export const IconLeft = meta.story({
  args: {
    ...Default.input.args,
    icon: <NavigateToPreviousIcon />,
    iconVariant: "left",
  },
});

export const IconOnly = meta.story({
  args: {
    ...Default.input.args,
    icon: <NavigateToNextIcon />,
    iconVariant: "only",
  },
});

export const Small = meta.story({
  args: {
    ...Default.input.args,
    size: "small",
  },
});

export const AsChild = meta.story({
  args: {
    ...Default.input.args,
    children: <a href="/path/to/target">Link</a>,
    asChild: true,
    icon: <NavigateToNextIcon />,
    iconVariant: "only",
  },
});

export const WithNotification = meta.story({
  args: {
    children: "View alerts",
    href: "#alerts",
    variant: "subtle",
    icon: <AlertIcon />,
    iconVariant: "only",
    notification: <Notification count={5} />,
  },
});

export const WithNotificationMaxCount = meta.story({
  args: {
    children: "Inbox",
    href: "#inbox",
    variant: "transparent",
    icon: <EmailIcon />,
    iconVariant: "only",
    notification: <Notification count={150} maxCount={99} />,
  },
});

export const WithNotificationAndText = meta.story({
  args: {
    children: "View all messages",
    href: "#messages",
    variant: "subtle",
    icon: <MessageIcon />,
    iconVariant: "right",
    notification: <Notification count={12} maxCount={9} />,
  },
});

export const WithFeedbackNotification = meta.story({
  args: {
    children: "User feedback",
    href: "#feedback",
    variant: "subtle",
    icon: <FeedbackIcon />,
    iconVariant: "left",
    notification: <Notification count={3} />,
  },
});
