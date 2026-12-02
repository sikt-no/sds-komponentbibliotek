import { Link } from "@sikt/sds-core";

export const Links = ({ hide }) => (
  <>
    <Link href="/a">Plain</Link>
    <Link href="/b" isExternal noIcon>External, no icon</Link>
    <Link href="/c" noIcon={hide}>Dynamic noIcon</Link>
    <Link href="/d" icon={<ArrowRightIcon />}>Icon right</Link>
    <Link href="/e" icon={<ArrowLeftIcon />} iconVariant="left">Icon left</Link>
    <Link asChild>
      <RouterLink to="/f">asChild</RouterLink>
    </Link>
  </>
);
