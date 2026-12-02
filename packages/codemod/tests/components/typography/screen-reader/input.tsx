import { ScreenReaderOnly, Link, type ScreenReaderOnlyProps } from "@sikt/sds-core";

export const Hidden = ({ focus, extra, ...props }) => (
  <>
    <ScreenReaderOnly>Skjult</ScreenReaderOnly>
    <ScreenReaderOnly isFocusable id="skip">Hopp til innhold</ScreenReaderOnly>
    <ScreenReaderOnly isFocusable={false}>Ikke fokuserbar</ScreenReaderOnly>
    <ScreenReaderOnly isFocusable={focus} className="extra">Dynamisk</ScreenReaderOnly>
    <ScreenReaderOnly className={extra}>Uttrykk</ScreenReaderOnly>
    <ScreenReaderOnly className={clsx("a", focus && "b")}>Kall</ScreenReaderOnly>
    <Link href="/">Lenke</Link>
  </>
);

export const Spread = (props: ScreenReaderOnlyProps) => <ScreenReaderOnly {...props} />;
