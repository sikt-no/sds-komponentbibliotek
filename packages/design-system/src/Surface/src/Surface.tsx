import { Slot } from "@radix-ui/react-slot";
import { clsx } from "clsx/lite";
import type { HTMLAttributes } from "react";
import "./surface.css";
import type { SurfaceVariant } from "../../../types";

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  /** Render as the child element (e.g. a `<section>` or `<article>`). */
  asChild?: boolean;
  /**
   * Overrides the automatic chain by starting a fresh surface in the chosen
   * palette. Leave unset to inherit and alternate — one level below a Surface
   * flips to the opposite step (`surface-1` ↔ `surface-2`).
   *
   * @default undefined
   */
  variant?: SurfaceVariant;
}

export const Surface = ({
  asChild,
  variant,
  className,
  ...rest
}: SurfaceProps) => {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      className={clsx("sd3-surface", className)}
      data-variant={variant}
      {...rest}
    />
  );
};

Surface.displayName = "Surface";
