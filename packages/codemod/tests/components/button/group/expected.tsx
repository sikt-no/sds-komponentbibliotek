import { Button } from "@sikt/sd3-design-system";

export const Groups = () => (
  <>
    <Button.Group position="split">
      <Button>Save</Button>
    </Button.Group>
    <Button.Group position="left" direction="vertical" className="x">
      <Button>Save</Button>
    </Button.Group>
    <Button.Group position="right">
      <Button>Save</Button>
    </Button.Group>
  </>
);
