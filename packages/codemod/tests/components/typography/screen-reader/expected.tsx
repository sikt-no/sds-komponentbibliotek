import { Link } from "@sikt/sd3-design-system";
import { type ScreenReaderOnlyProps, ScreenReaderOnly } from "@sikt/sds-core";

export const Hidden = ({ focus, extra, ...props }) => (
  <>
    <span className="sd3-visually-hidden">Skjult</span>
    <span className="sd3-visually-hidden" data-focusable id="skip">Hopp til innhold</span>
    <span className="sd3-visually-hidden">Ikke fokuserbar</span>
    <span className="sd3-visually-hidden extra" data-focusable={focus ? "" : undefined}>Dynamisk</span>
    <span className={`sd3-visually-hidden ${extra ?? ""}`}>Uttrykk</span>
    <span className={`sd3-visually-hidden ${(clsx("a", focus && "b")) ?? ""}`}>Kall</span>
    <Link href="/">Lenke</Link>
  </>
);

export const Spread = (props: ScreenReaderOnlyProps) => <ScreenReaderOnly {...props} />;
