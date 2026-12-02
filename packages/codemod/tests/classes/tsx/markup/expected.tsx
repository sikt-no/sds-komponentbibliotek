export const Page = ({ big }) => (
  <>
    <h2 className="sd3-typography" data-variant="application" data-size="sm">Tittel</h2>
    <a className="sd3-typography" data-variant="link" href="/om">Om oss</a>
    <label className="sd3-typography" data-variant="label" data-size="lg" htmlFor="x">Navn</label>
    <span className={clsx("sd3-visually-hidden", big && "x")} data-focusable>Hopp</span>
    <span className={clsx("sd3-visually-hidden", big && "x")}>Skjult</span>
    <p className={clsx("sd3-typography")} data-variant="body" data-size={big ? "lg" : "md"}>Dynamisk</p>
    <p className="sds-typography-body sds-typography-label">Konflikt</p>
  </>
);

document.querySelector(".sd3-typography[data-variant=overline]");

export const Dynamic = ({ big, size, x }) => (
  <>
    <a className={"sd3-typography"} data-variant="link" href="/a">Expression string</a>
    <a className={`sd3-typography ${x}`} data-variant="link" href="/b">Template</a>
    <a className={clsx("sd3-typography", x)} data-variant="link" href="/c">clsx</a>
    <a className={cn("sd3-typography", x)} data-variant="link" data-is="external" href="/d">Two classes</a>
    <a class="sd3-typography" data-variant="link" href="/e">class in JSX</a>
    <p className={`sds-typography-body--${size}`}>Glued to an expression</p>
    <span className={big ? "sd3-typography" : "x"} data-variant={big ? "overline" : undefined}>Ternary</span>
  </>
);

export const Variable = ({ removeHoverMarginY, className }) => {
  const classes = clsx(
    css.menuLink,
    removeHoverMarginY && css.removeHoverMarginY,
    "sd3-typography",
    className,
  );
  return <a className={classes} data-variant="link" href="/">Variable</a>;
};

export const FromProp = ({ linkClass }) => <a className={linkClass} href="/">Prop</a>;

export const html = '<a class="sd3-typography" data-variant="link" data-is="external" href="https://sikt.no">Sikt</a>';
export const escaped = "<span class=\"sd3-typography\" data-variant=\"overline\">Overline</span>";

export const SdsLink = ({ ignoreSdsStyling, noIcon, className, ...props }) => (
  <Link
    {...props}
    className={
      ignoreSdsStyling
        ? className
        : clsx(
            "sd3-typography",
            className,
          )
    } data-variant={!ignoreSdsStyling ? "link" : undefined} data-is={!ignoreSdsStyling && noIcon ? "hide-icon" : undefined}
  />
);

export const ObjectSyntax = ({ external }) => (
  <a className={clsx("sd3-typography")} data-variant="link" data-is={external ? "external" : undefined} href="/">Object</a>
);
