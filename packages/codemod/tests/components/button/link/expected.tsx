import { Button } from "@sikt/sd3-design-system";

export const Links = () => (
  <>
    <Button asChild><a href="/home" target="_blank">
      Home
    </a></Button>
    <Button asChild variant="secondary"><a href="/next">Next<Button.Icon><ArrowRightIcon /></Button.Icon></a></Button>
    <Button asChild variant="secondary"><a href="/close" aria-label="Close"><Button.Icon><XIcon /></Button.Icon></a></Button>
    <Button variant="tertiary" asChild>
      <Link to="/profile">Profile</Link>
    </Button>
    <ButtonLink asChild icon={<XIcon />}>
      <Link to="/x">X</Link>
    </ButtonLink>
  </>
);
