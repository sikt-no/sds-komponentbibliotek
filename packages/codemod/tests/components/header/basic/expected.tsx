import { Header } from "@sikt/sd3-design-system";
import NextLink from "next/link";

export const A = ({ status }: { status: React.ReactNode }) => (
  <>
    <Header><Header.SkipLink href="#main">Gå til innhold</Header.SkipLink><Header.Content><Header.Logo /></Header.Content></Header>
    <Header className="x"><Header.SkipLink href="#content">Skip to content</Header.SkipLink><Header.Content><Header.LogoLink asChild><NextLink href="/" className="sds-typography-link"><Header.Logo productName="FS Admin" /></NextLink></Header.LogoLink><button>Menu</button><a href="/a">A</a><button>Log in</button></Header.Content>{status}</Header>
    <><nav>Global</nav><Header><Header.SkipLink href="#main">Gå til innhold</Header.SkipLink><Header.Content><Header.LogoLink asChild><a href="/"><Header.Logo /></a></Header.LogoLink></Header.Content></Header></>
  </>
);
