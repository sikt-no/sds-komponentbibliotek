export const Page = ({ big }) => (
  <>
    <h2 className="sds-typography-application-headline--s">Tittel</h2>
    <a className="sds-typography-link" href="/om">Om oss</a>
    <label className="sds-typography-label sds-typography-label--l" htmlFor="x">Navn</label>
    <span className={clsx("sds-screen-reader-only--focusable", big && "x")}>Hopp</span>
    <span className={clsx("sds-screen-reader-only", big && "x")}>Skjult</span>
    <p className={clsx("sds-typography-body", big && "sds-typography-body--l")}>Dynamisk</p>
    <p className="sds-typography-body sds-typography-label">Konflikt</p>
  </>
);

document.querySelector(".sds-typography-overline");

export const Dynamic = ({ big, size, x }) => (
  <>
    <a className={"sds-typography-link"} href="/a">Expression string</a>
    <a className={`sds-typography-link ${x}`} href="/b">Template</a>
    <a className={clsx("sds-typography-link", x)} href="/c">clsx</a>
    <a className={cn("sds-typography-link", "sds-typography-link--external", x)} href="/d">Two classes</a>
    <a class="sds-typography-link" href="/e">class in JSX</a>
    <p className={`sds-typography-body--${size}`}>Glued to an expression</p>
    <span className={big ? "sds-typography-overline" : "x"}>Ternary</span>
  </>
);

export const Variable = ({ removeHoverMarginY, className }) => {
  const classes = clsx(
    css.menuLink,
    removeHoverMarginY && css.removeHoverMarginY,
    "sds-typography-link",
    className,
  );
  return <a className={classes} href="/">Variable</a>;
};

export const FromProp = ({ linkClass }) => <a className={linkClass} href="/">Prop</a>;

export const html = '<a class="sds-typography-link sds-typography-link--external" href="https://sikt.no">Sikt</a>';
export const escaped = "<span class=\"sds-typography-overline\">Overline</span>";

export const SdsLink = ({ ignoreSdsStyling, noIcon, className, ...props }) => (
  <Link
    {...props}
    className={
      ignoreSdsStyling
        ? className
        : clsx(
            "sds-typography-link",
            noIcon && "sds-typography-link--no-icon",
            className,
          )
    }
  />
);

export const ObjectSyntax = ({ external }) => (
  <a className={clsx("sds-typography-link", { "sds-typography-link--external": external })} href="/">Object</a>
);
