import { Logo, type LogoProps } from "@sikt/sd3-sikt-logo";

export const Header = (props: LogoProps) => (
  <>
    <Logo />
    <Logo variant="secondary" lang="en" />
    <Logo productName="Søknadsweb" variant="secondary" />
  </>
);
