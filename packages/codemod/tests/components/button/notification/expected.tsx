import { Button } from "@sikt/sd3-design-system";
import { Badge } from "@sikt/sd3-design-system";
import { Notification } from "@sikt/sds-notification";

export const Inbox = ({ hasNew }) => (
  <>
    <Badge.Position><Notification count={3} /><Button variant="secondary">Inbox</Button></Badge.Position>
    <Badge.Position>{hasNew && <Notification />}<Button aria-label="Varsler"><Button.Icon><BellIcon /></Button.Icon></Button></Badge.Position>
    <Badge.Position><Notification /><Button variant="secondary" aria-label="Lukk"><Button.Icon><XIcon /></Button.Icon></Button></Badge.Position>
  </>
);
