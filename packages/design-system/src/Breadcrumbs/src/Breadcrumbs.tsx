import { MoveToNextIcon } from "@sikt/sds-icons";
import { clsx } from "clsx/lite";
import {
  AnchorHTMLAttributes,
  Children,
  cloneElement,
  HTMLAttributes,
  isValidElement,
  ReactElement,
  ReactNode,
} from "react";
import { AriaLabelOrAriaLabelledby, SizeDensity } from "../../../types";
import { Link } from "../../Typography/src/Link/Link";
import "./breadcrumbs.css";

export type BreadcrumbsProps = Omit<
  HTMLAttributes<HTMLElement>,
  "aria-label" | "aria-labelledby"
> & {
  /**
   * `Breadcrumbs.Item` elements, in trail order. The last item automatically
   * receives `aria-current="page"`; pass an `href` to keep it interactive,
   * or omit `href` to render it as plain text.
   */
  children: ReactNode;
  /** @default "standard" */
  size?: SizeDensity;
} & AriaLabelOrAriaLabelledby;

export interface BreadcrumbsItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  /**
   * Render the consumer's child element as the link (via Radix `Slot`).
   * Use with framework routers: `<Breadcrumbs.Item asChild><NextLink href="/x">…</NextLink></Breadcrumbs.Item>`.
   *
   * @default false
   */
  asChild?: boolean;
}

const BreadcrumbsItem = ({
  asChild = false,
  children,
  href,
  "aria-current": ariaCurrent,
  ...rest
}: BreadcrumbsItemProps) => {
  const isInteractive = Boolean(href) || asChild;

  return (
    <li data-part="item">
      {isInteractive ? (
        <Link
          asChild={asChild}
          href={href}
          aria-current={ariaCurrent}
          {...rest}
        >
          {children}
        </Link>
      ) : (
        <span {...rest} aria-current={ariaCurrent}>
          {children}
        </span>
      )}
      <span aria-hidden="true" data-part="separator">
        <MoveToNextIcon />
      </span>
    </li>
  );
};

BreadcrumbsItem.displayName = "Breadcrumbs.Item";

const BreadcrumbsRoot = ({
  className,
  children,
  size = "standard",
  ...rest
}: BreadcrumbsProps) => {
  const items = Children.toArray(children).filter(
    (child): child is ReactElement<BreadcrumbsItemProps> =>
      isValidElement(child),
  );
  const lastIndex = items.length - 1;

  return (
    <nav
      className={clsx("sd3-breadcrumbs", className)}
      data-size={size}
      {...rest}
    >
      <ol data-part="list">
        {items.map((item, index) =>
          cloneElement(item, {
            key: item.key ?? index,
            ...(index === lastIndex && { "aria-current": "page" }),
          }),
        )}
      </ol>
    </nav>
  );
};

BreadcrumbsRoot.displayName = "Breadcrumbs";

export const Breadcrumbs = Object.assign(BreadcrumbsRoot, {
  Item: BreadcrumbsItem,
});
