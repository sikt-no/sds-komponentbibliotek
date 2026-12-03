import { Footer } from "@sikt/sds-footer";
import "@sikt/sds-footer/dist/index.css";

export const A = ({ home }: { home?: string }) => (
  <>
    <Footer>
      <p>Contact</p>
    </Footer>
    <Footer lang="en" logoHref="/" className="x">
      <p>Contact</p>
    </Footer>
    <Footer logoHref="" />
    <Footer logoHref={home}>Text</Footer>
  </>
);
