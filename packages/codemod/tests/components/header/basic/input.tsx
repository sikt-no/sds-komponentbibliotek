import { Header } from "@sikt/sds-header";
import "@sikt/sds-header/dist/index.css";
import NextLink from "next/link";

export const A = ({ status }: { status: React.ReactNode }) => (
  <>
    <Header />
    <Header
      logoText="FS Admin"
      logoLink={<NextLink href="/" className="sds-typography-link" />}
      skipLinkId="content"
      skipLinkText="Skip to content"
      leftSlot={<button>Menu</button>}
      rightSlot={<button>Log in</button>}
      applicationStatus={status}
      className="x"
    >
      <a href="/a">A</a>
    </Header>
    <Header topSlot={<nav>Global</nav>} logoLink={<a href="/">Home</a>} />
  </>
);
