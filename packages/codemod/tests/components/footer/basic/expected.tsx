import { Footer } from "@sikt/sd3-design-system";

export const A = ({ home }: { home?: string }) => (
  <>
    <Footer><Footer.Link href="//sikt.no"><Footer.Logo /></Footer.Link><p>Contact</p></Footer>
    <Footer className="x"><Footer.Link href="/"><Footer.Logo lang="en" /></Footer.Link><p>Contact</p></Footer>
    <Footer><Footer.Logo /></Footer>
    <Footer>{home ? <Footer.Link href={home}><Footer.Logo /></Footer.Link> : <Footer.Logo />}Text</Footer>
  </>
);
