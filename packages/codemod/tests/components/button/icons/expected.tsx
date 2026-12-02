import { Button } from "@sikt/sd3-design-system";

export const Icons = () => (
  <>
    <Button>Next<Button.Icon><ArrowRightIcon /></Button.Icon></Button>
    <Button><Button.Icon><ArrowLeftIcon /></Button.Icon>
      Back
    </Button>
    <Button variant="secondary" aria-label="Close dialog"><Button.Icon><XIcon /></Button.Icon></Button>
    <Button variant="secondary" aria-label="Lukk"><Button.Icon><XIcon /></Button.Icon></Button>
    <Button variant="secondary" aria-label="Close"><Button.Icon><XIcon /></Button.Icon></Button>
  </>
);
