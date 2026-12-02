import { Notification, type NotificationProps } from "@sikt/sds-notification";
import "@sikt/sds-notification/dist/index.css";

export const Notifications = ({ unread }) => (
  <>
    <Notification />
    <Notification variant="critical" count={unread} maxCount={99} />
    <Notification count="5" aria-label="5 nye" />
    <Notification {...props} />
  </>
);
