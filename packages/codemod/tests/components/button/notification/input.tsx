import { Button } from "@sikt/sds-button";
import { Notification } from "@sikt/sds-notification";

export const Inbox = ({ hasNew }) => (
  <>
    <Button notification={<Notification count={3} />}>Inbox</Button>
    <Button
      variant="strong"
      notification={hasNew && <Notification />}
      icon={<BellIcon />}
      iconVariant="only"
    >
      Varsler
    </Button>
    <Button notification={<Notification />} icon={<XIcon />} aria-label="Lukk" />
  </>
);
