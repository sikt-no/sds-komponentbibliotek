import { Button, ButtonGroup } from "@sikt/sds-button";

export const Groups = () => (
  <>
    <ButtonGroup>
      <Button variant="strong">Save</Button>
    </ButtonGroup>
    <ButtonGroup variant="left" orientation="vertical" className="x">
      <Button variant="strong">Save</Button>
    </ButtonGroup>
    <ButtonGroup variant="right" orientation="horizontal">
      <Button variant="strong">Save</Button>
    </ButtonGroup>
  </>
);
