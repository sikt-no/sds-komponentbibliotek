/**
 * SDS token → SD3 token.
 *
 * Key:   SDS token path joined with "-" (CSS name without `--sds-`).
 * Value: SD3 token path joined with "." (CSS name is `--sd3-` + path with "." → "-"),
 *        or `null` when SD3 has no equivalent. The codemod leaves those in place and warns.
 *
 * Unmarked entries match exactly by value. `≈` marks a semantic match with a different value,
 * to be reviewed by design.
 */
const map: Record<string, string | null> = {
  // Breakpoints
  "base-breakpoint-tablet": "breakpoint.md",
  "base-breakpoint-desktop": "breakpoint.lg",
  "base-breakpoint-ultrawide": "breakpoint.xl",

  // Base size scale
  "base-size-xxxs": "space.component.050",
  "base-size-xxs": "space.component.100",
  "base-size-xs": "space.component.200",
  "base-size-s": "space.component.300",
  "base-size-s1": "space.component.400",
  "base-size-m": "space.component.600",
  "base-size-m1": "space.component.800",
  "base-size-l": "space.component.1200",
  "base-size-xl": "space.component.2400",
  "base-size-xxl": null, // 192px, no SD3 step

  // Z-index
  "base-zindex-default": "zindex.default",
  "base-zindex-drawer": "zindex.drawer",
  "base-zindex-menu": "zindex.menu",
  "base-zindex-modal": "zindex.modal",

  // Animation
  "effect-animation-duration-short": "animation.duration-short",
  "effect-animation-duration-medium": "animation.duration-medium",
  "effect-animation-duration-long": "animation.duration-long",
  "effect-animation-easing-default": "animation.easing-default",

  // Shadow
  "effect-shadow-elevated-default": "shadow.md", // ≈ 0 4px 24px 10% → layered md
  "effect-shadow-elevated-hover": "shadow.lg", // ≈ 0 4px 12px 25% → layered lg
  "color-shadow-elevated-default": null, // SD3 shadows embed their color
  "color-shadow-elevated-hover": null,

  // Border
  "space-border-weight-thin": "space.border.weight.025",
  "space-border-weight-regular": "space.border.weight.050",
  "space-border-weight-bold": "space.border.weight.100",
  "space-border-radius-minimal": "space.border.radius.100",
  "space-border-radius-small": "space.border.radius.200",
  "space-border-radius-medium": "space.border.radius.300",
  "space-border-radius-large": "space.border.radius.600",
  "space-border-radius-full": "space.border.radius.full",

  // Gap
  "space-gap-minimal": "space.component.100",
  "space-gap-tiny": "space.component.200",
  "space-gap-small": "space.component.300",
  "space-gap-medium": "space.component.600",
  "space-gap-large": "space.component.1200",

  // Padding (medium/large/huge were responsive in SDS; SD3 layout space follows the space theme instead)
  "space-padding-infinitesimal": "space.component.050",
  "space-padding-minimal": "space.component.100",
  "space-padding-tiny": "space.component.200",
  "space-padding-small": "space.component.300",
  "space-padding-medium": "space.layout.600", // ≈ 12/16/24px → 20px (comfortable)
  "space-padding-large": "space.layout.1200", // ≈ 24/32/48px → 40px (comfortable)
  "space-padding-huge": "space.layout.1600", // ≈ 32/48/96px → 56px (comfortable)

  // Grid
  "space-grid-full": null,
  "space-grid-max-width": null,

  // Typography primitives
  "typography-fontweight-regular": "typography.weight.regular",
  "typography-fontweight-semibold": "typography.weight.semibold",
  "typography-fontweight-bold": "typography.weight.bold",
  "typography-fontsize-100": null, // SD3 has no raw font size scale, use a role token
  "typography-fontsize-200": "typography.size.text.body-sm",
  "typography-fontsize-300": "typography.size.text.body-md",
  "typography-fontsize-400": "typography.size.text.body-lg",
  "typography-fontsize-500": "typography.size.text.body-xl",
  "typography-fontsize-600": "typography.size.application.md",
  "typography-fontsize-700": "typography.size.application.lg",
  "typography-fontsize-800": "typography.size.editorial.sm",
  "typography-fontsize-900": "typography.size.application.xl",
  "typography-fontsize-1000": null,
  "typography-fontsize-1100": "typography.size.application.xxl",
  "typography-fontsize-1200": "typography.size.editorial.xl",
  "typography-fontsize-1300": "typography.size.editorial.xxl",
  "typography-fontsize-1400": null,
  "typography-fontsize-1500": null,
  "typography-lineheight-xs": null, // SD3 has no raw line height scale, use a role token
  "typography-lineheight-s": null,
  "typography-lineheight-m": null,
  "typography-lineheight-l": "typography.line-height.text.body.md",
  "typography-lineheight-xl": "typography.line-height.text.body.xl",
  "typography-letterspacing-wide": null,

  // Typography roles: body
  "typography-body-s-fontsize": "typography.size.text.body-sm",
  "typography-body-s-fontweight": "typography.weight.regular",
  "typography-body-s-lineheight": "typography.line-height.text.body-sm", // ≈ 1.6 → 1.571
  "typography-body-default-fontsize": "typography.size.text.body-md",
  "typography-body-default-fontweight": "typography.weight.regular",
  "typography-body-default-lineheight": "typography.line-height.text.body-md",
  "typography-body-l-fontsize": "typography.size.text.body-lg",
  "typography-body-l-fontweight": "typography.weight.regular",
  "typography-body-l-lineheight": "typography.line-height.text.body-lg", // ≈ 1.35 → 1.556
  "typography-body-xl-fontsize": "typography.size.text.body-xl",
  "typography-body-xl-fontweight": "typography.weight.regular",
  "typography-body-xl-lineheight": "typography.line-height.text.body-xl", // ≈ 1.5 → 1.6

  // Typography roles: label & overline
  "typography-label-default-fontsize": "typography.size.text.label",
  "typography-label-default-fontweight": "typography.weight.semibold",
  "typography-label-default-lineheight": "typography.line-height.text.label",
  "typography-label-l-fontsize": "typography.size.text.label-lg",
  "typography-label-l-fontweight": "typography.weight.semibold",
  "typography-label-l-lineheight": "typography.line-height.text.label-lg", // ≈ 1.35 → 1.333
  "typography-overline-default-fontsize": "typography.size.text.overline",
  "typography-overline-default-fontweight": "typography.weight.semibold",
  "typography-overline-default-lineheight":
    "typography.line-height.text.overline", // ≈ 1.15 → 1.143
  "typography-overline-default-texttransform": null, // use `text-transform: uppercase`

  // Typography roles: editorial headlines (by name; SD3 sizes follow the typography theme, not breakpoints)
  "typography-editorial-headline-xxs-fontsize": "typography.size.editorial.xxs",
  "typography-editorial-headline-xxs-fontweight": "typography.weight.semibold",
  "typography-editorial-headline-xxs-lineheight":
    "typography.line-height.editorial.xxs",
  "typography-editorial-headline-xs-fontsize": "typography.size.editorial.xs",
  "typography-editorial-headline-xs-fontweight": "typography.weight.semibold",
  "typography-editorial-headline-xs-lineheight":
    "typography.line-height.editorial.xs", // ≈
  "typography-editorial-headline-s-fontsize": "typography.size.editorial.sm", // ≈
  "typography-editorial-headline-s-fontweight": "typography.weight.semibold",
  "typography-editorial-headline-s-lineheight":
    "typography.line-height.editorial.sm", // ≈
  "typography-editorial-headline-m-fontsize": "typography.size.editorial.md", // ≈
  "typography-editorial-headline-m-fontweight": "typography.weight.semibold",
  "typography-editorial-headline-m-lineheight":
    "typography.line-height.editorial.md",
  "typography-editorial-headline-l-fontsize": "typography.size.editorial.lg", // ≈
  "typography-editorial-headline-l-fontweight": "typography.weight.semibold",
  "typography-editorial-headline-l-lineheight":
    "typography.line-height.editorial.lg", // ≈
  "typography-editorial-headline-xl-fontsize": "typography.size.editorial.xl", // ≈
  "typography-editorial-headline-xl-fontweight": "typography.weight.semibold",
  "typography-editorial-headline-xl-lineheight":
    "typography.line-height.editorial.xl", // ≈
  "typography-editorial-headline-xxl-fontsize": "typography.size.editorial.xxl", // ≈
  "typography-editorial-headline-xxl-fontweight": "typography.weight.semibold",
  "typography-editorial-headline-xxl-lineheight":
    "typography.line-height.editorial.xxl", // ≈

  // Typography roles: application headlines (by name)
  "typography-application-headline-xxs-fontsize":
    "typography.size.application.xxs",
  "typography-application-headline-xxs-fontweight":
    "typography.weight.semibold",
  "typography-application-headline-xxs-lineheight":
    "typography.line-height.application.xxs",
  "typography-application-headline-xs-fontsize":
    "typography.size.application.xs",
  "typography-application-headline-xs-fontweight": "typography.weight.semibold",
  "typography-application-headline-xs-lineheight":
    "typography.line-height.application.xs", // ≈
  "typography-application-headline-s-fontsize":
    "typography.size.application.sm",
  "typography-application-headline-s-fontweight": "typography.weight.semibold",
  "typography-application-headline-s-lineheight":
    "typography.line-height.application.sm", // ≈
  "typography-application-headline-m-fontsize":
    "typography.size.application.md",
  "typography-application-headline-m-fontweight": "typography.weight.semibold",
  "typography-application-headline-m-lineheight":
    "typography.line-height.application.md", // ≈
  "typography-application-headline-l-fontsize":
    "typography.size.application.lg",
  "typography-application-headline-l-fontweight": "typography.weight.semibold",
  "typography-application-headline-l-lineheight":
    "typography.line-height.application.lg", // ≈
  "typography-application-headline-xl-fontsize":
    "typography.size.application.xl", // ≈
  "typography-application-headline-xl-fontweight": "typography.weight.semibold",
  "typography-application-headline-xl-lineheight":
    "typography.line-height.application.xl", // ≈
  "typography-application-headline-xxl-fontsize":
    "typography.size.application.xxl", // ≈
  "typography-application-headline-xxl-fontweight":
    "typography.weight.semibold",
  "typography-application-headline-xxl-lineheight":
    "typography.line-height.application.xxl", // ≈

  // Color: brand
  "color-brand-primary-strong": "color.brand.primary-strong",
  "color-brand-primary-subtle": "color.brand.primary-subtle",
  "color-brand-accent-strong": "color.brand.accent-strong",
  "color-brand-accent-subtle": null,
  "color-brand-neutral-strong": null,
  "color-brand-neutral-subtle": null,

  // Color: data visualization → category
  "color-datavisualization-category-1": "color.component.category.strong.1",
  "color-datavisualization-category-2": "color.component.category.strong.2", // ≈ #ffac70 → #fdb972
  "color-datavisualization-category-3": null, // #fbc774 was dropped
  "color-datavisualization-category-4": "color.component.category.strong.3",
  "color-datavisualization-category-5": "color.component.category.strong.4",
  "color-datavisualization-category-6": "color.component.category.strong.5",
  "color-datavisualization-category-7": "color.component.category.strong.6",
  "color-datavisualization-category-8": "color.component.category.strong.7",

  // Color: interaction
  "color-interaction-primary-strong-default":
    "color.interaction.primary.default",
  "color-interaction-primary-strong-highlight":
    "color.interaction.primary.hover",
  "color-interaction-primary-strong-pressed":
    "color.interaction.primary.pressed",
  "color-interaction-primary-subtle-default":
    "color.interaction.subtle.default",
  "color-interaction-primary-subtle-highlight":
    "color.interaction.subtle.hover",
  "color-interaction-primary-subtle-pressed":
    "color.interaction.subtle.pressed",
  "color-interaction-primary-transparent-default":
    "color.interaction.subtle.transparent",
  "color-interaction-primary-transparent-highlight":
    "color.interaction.subtle.hover",
  "color-interaction-primary-transparent-pressed":
    "color.interaction.subtle.pressed",
  "color-interaction-neutral-strong-default": null,
  "color-interaction-neutral-strong-highlight": null,
  "color-interaction-neutral-strong-pressed": null,
  "color-interaction-neutral-subtle-default":
    "color.interaction.neutral.default", // ≈
  "color-interaction-neutral-subtle-highlight":
    "color.interaction.neutral.hover", // ≈
  "color-interaction-neutral-subtle-pressed":
    "color.interaction.neutral.pressed", // ≈
  "color-interaction-neutral-transparent-default":
    "color.interaction.neutral.transparent",
  "color-interaction-neutral-transparent-highlight":
    "color.interaction.neutral.hover", // ≈
  "color-interaction-neutral-transparent-pressed":
    "color.interaction.neutral.pressed", // ≈
  "color-interaction-danger-strong-default":
    "color.interaction.critical.default", // ≈ dark
  "color-interaction-danger-strong-highlight":
    "color.interaction.critical.hover",
  "color-interaction-danger-strong-pressed":
    "color.interaction.critical.pressed", // ≈ dark

  // Color: layout
  "color-layout-page-default": "color.background.default",
  "color-layout-page-overlay": "color.background.overlay",
  "color-layout-divider-strong": "color.border.strong", // ≈
  "color-layout-divider-subtle": "color.border.subtle", // ≈
  "color-layout-focus-border": "color.focus.border",
  "color-layout-background-default": "color.surface.default-1",
  "color-layout-background-primary": "color.surface.brand-1",
  "color-layout-background-neutral": "color.support.neutral.subtle", // ≈
  "color-layout-background-info": "color.support.info.subtle",
  "color-layout-background-success": "color.support.success.subtle",
  "color-layout-background-warning": "color.support.warning.subtle", // ≈
  "color-layout-background-critical": "color.support.critical.subtle",

  // Color: support
  "color-support-info-strong": "color.support.info.strong",
  "color-support-info-subtle": "color.support.info.subtle",
  "color-support-success-strong": "color.support.success.strong",
  "color-support-success-subtle": "color.support.success.subtle",
  "color-support-warning-strong": "color.support.warning.strong", // ≈ #ffb700 → #946200
  "color-support-warning-subtle": "color.support.warning.subtle", // ≈
  "color-support-critical-strong": "color.support.critical.strong",
  "color-support-critical-subtle": "color.support.critical.subtle",

  // Color: text
  "color-text-primary": "color.text.primary",
  "color-text-on-strong": "color.text.on-strong",
  "color-text-secondary": "color.text.secondary", // ≈ dark
  "color-text-critical": "color.text.critical",
};

export default map;
