import { Badge } from "@sikt/sd3-design-system";
import { type NotificationProps } from "@sikt/sds-notification";

export const Notifications = ({ unread }) => (
  <>
    <Badge variant="info" />
    <Badge variant="critical" maxNumber={99}>{unread}</Badge>
    <Badge variant="info" aria-label="5 nye">5</Badge>
    <Badge variant="info" {...props} />
  </>
);
