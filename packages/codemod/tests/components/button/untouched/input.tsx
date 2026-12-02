import { Button } from "@sikt/sds-button";

export const Untouched = (props) => (
  <>
    <Button variant={props.variant}>Dynamic</Button>
    <Button {...props}>Spread</Button>
  </>
);
