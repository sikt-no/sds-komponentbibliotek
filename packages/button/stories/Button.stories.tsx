import preview from "../../../apps/storybook/.storybook/preview";
import {
  NavigateToNextIcon,
  NavigateToPreviousIcon,
  AlertIcon,
  EmailIcon,
  NotificationIcon,
  UserProfileCircleIcon,
} from "../../icons/index";
import { Notification } from "../../notification/index";
import { Button, ButtonProps } from "../index";
import "../../notification/dist/index.css";

const meta = preview.type<{ args: ButtonProps }>().meta({
  title: "SDS/Components/Button/Button",
  component: Button,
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
    children: "Button",
    variant: "subtle",
    size: "default",
    disabled: false,
    onClick: () => {
      alert("click handler");
    },
  },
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

export const WithNotification = meta.story({
  args: {
    children: "Alerts",
    variant: "subtle",
    icon: <AlertIcon />,
    iconVariant: "only",
    notification: <Notification count={5} />,
  },
});

export const WithNotificationMaxCount = meta.story({
  args: {
    children: "Inbox",
    variant: "transparent",
    icon: <EmailIcon />,
    iconVariant: "only",
    notification: <Notification count={150} maxCount={99} />,
  },
});

export const WithNotificationNoCount = meta.story({
  args: {
    children: "Messages",
    variant: "transparent",
    icon: <NotificationIcon />,
    iconVariant: "only",
    notification: <Notification />,
  },
});

export const WithNotificationAndText = meta.story({
  args: {
    children: "View feedback",
    variant: "subtle",
    notification: <Notification count={3} />,
  },
});

export const WithNotificationIconLeft = meta.story({
  args: {
    children: "User activity",
    variant: "subtle",
    icon: <UserProfileCircleIcon />,
    iconVariant: "left",
    notification: <Notification count={25} maxCount={9} />,
  },
});
