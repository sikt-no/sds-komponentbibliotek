import { ButtonLink } from "@sikt/sds-button";

export const Links = () => (
  <>
    <ButtonLink href="/home" variant="strong" target="_blank">
      Home
    </ButtonLink>
    <ButtonLink href="/next" icon={<ArrowRightIcon />}>Next</ButtonLink>
    <ButtonLink href="/close" icon={<XIcon />} iconVariant="only">Close</ButtonLink>
    <ButtonLink asChild variant="transparent">
      <Link to="/profile">Profile</Link>
    </ButtonLink>
    <ButtonLink asChild icon={<XIcon />}>
      <Link to="/x">X</Link>
    </ButtonLink>
  </>
);
