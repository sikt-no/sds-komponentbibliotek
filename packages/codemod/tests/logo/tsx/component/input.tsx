import { Logo, type LogoProps } from "@sikt/sds-logo";
import "@sikt/sds-logo/dist/index.css";

export const Header = (props: LogoProps) => (
  <>
    <Logo />
    <Logo variant="secondary" lang="en" />
    <Logo productName="Søknadsweb" variant="secondary" />
  </>
);
