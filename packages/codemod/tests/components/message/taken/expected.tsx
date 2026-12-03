import { Button } from "@sikt/sd3-design-system";
import { StatusMessage as Sd3StatusMessage } from "@sikt/sd3-design-system";

const StatusMessage = () => (
  <Sd3StatusMessage variant="info"><Sd3StatusMessage.Body>Hello <Button>Hi</Button></Sd3StatusMessage.Body></Sd3StatusMessage>
);
