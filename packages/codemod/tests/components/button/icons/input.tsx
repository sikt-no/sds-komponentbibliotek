import { Button } from "@sikt/sds-button";

export const Icons = () => (
  <>
    <Button variant="strong" icon={<ArrowRightIcon />}>Next</Button>
    <Button variant="strong" icon={<ArrowLeftIcon />} iconVariant="left">
      Back
    </Button>
    <Button icon={<XIcon />} iconVariant="only">
      Close dialog
    </Button>
    <Button icon={<XIcon />} iconVariant="only" aria-label="Lukk">
      <Trans>close</Trans>
    </Button>
    <Button icon={<XIcon />} aria-label="Close" />
  </>
);
