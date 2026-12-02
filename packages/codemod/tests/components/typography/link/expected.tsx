import { Link } from "@sikt/sd3-design-system";

export const Links = ({ hide }) => (
  <>
    <Link href="/a">Plain</Link>
    <Link href="/b" isExternal hideIcon>External, no icon</Link>
    <Link href="/c" hideIcon={hide}>Dynamic noIcon</Link>
    <Link href="/d">Icon right<Link.Icon><ArrowRightIcon /></Link.Icon></Link>
    <Link href="/e"><Link.Icon><ArrowLeftIcon /></Link.Icon>Icon left</Link>
    <Link asChild>
      <RouterLink to="/f">asChild</RouterLink>
    </Link>
  </>
);
