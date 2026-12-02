import { Button } from "@sikt/sd3-design-system";
import { Badge } from "@sikt/sd3-design-system";
import { Notification } from "@sikt/sds-notification";

export const Inbox = () => (
  <Badge.Position><Notification count={3} /><Button variant="secondary">Inbox</Button></Badge.Position>
);
