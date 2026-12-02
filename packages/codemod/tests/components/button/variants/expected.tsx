import { Button } from "@sikt/sd3-design-system";

export const Variants = () => (
  <>
    <Button variant="secondary" onClick={save}>Default</Button>
    <Button type="submit">Strong</Button>
    <Button variant="secondary">Subtle</Button>
    <Button variant="tertiary">Transparent</Button>
    <Button theme="critical">Critical</Button>
    <Button theme="neutral" variant="secondary">Neutral</Button>
    <Button theme="neutral" variant="tertiary">Neutral transparent</Button>
    <Button variant="secondary" size="small">Small</Button>
    <Button variant="secondary" disabled>Default size</Button>
  </>
);
