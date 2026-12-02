export const getMenuLinkClassName = ({
  removeHoverMarginY,
  className,
}: Pick<MenuLinkProps, "removeHoverMarginY" | "className">): string =>
  clsx(
    css.menuLink,
    removeHoverMarginY && css.removeHoverMarginY,
    "sds-typography-link",
    className,
  );

function getBodyClass() {
  return "sds-typography-body sds-typography-body--l";
}

const getConditional = (noIcon) => clsx("sds-typography-link", noIcon && "sds-typography-link--no-icon");

export const MenuLink = ({ removeHoverMarginY, className, ...props }) => (
  <a className={getMenuLinkClassName({ removeHoverMarginY, className })} data-variant="link" {...props} />
);

export const Body = () => <p className={getBodyClass()} data-variant="body" data-size="lg">Tekst</p>;

export const Conditional = ({ noIcon }) => <a className={getConditional(noIcon)} href="/">x</a>;

export const NotAHelper = () => <a className={unknown()} href="/">y</a>;
