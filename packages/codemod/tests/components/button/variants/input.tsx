import { Button } from "@sikt/sds-button";
import "@sikt/sds-button/dist/index.css";

export const Variants = () => (
  <>
    <Button onClick={save}>Default</Button>
    <Button variant="strong" type="submit">Strong</Button>
    <Button variant="subtle">Subtle</Button>
    <Button variant="transparent">Transparent</Button>
    <Button variant="critical">Critical</Button>
    <Button variant="neutral">Neutral</Button>
    <Button variant={"neutral-transparent"}>Neutral transparent</Button>
    <Button size="small">Small</Button>
    <Button size="default" disabled>Default size</Button>
  </>
);
