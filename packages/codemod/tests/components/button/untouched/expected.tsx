import { Button } from "@sikt/sd3-design-system";

export const Untouched = (props) => (
  <>
    <Button variant={props.variant}>Dynamic</Button>
    <Button {...props}>Spread</Button>
  </>
);
