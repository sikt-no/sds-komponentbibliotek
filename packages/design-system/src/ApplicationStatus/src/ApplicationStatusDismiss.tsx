import {
  DismissButton,
  type DismissButtonProps,
} from "../../_internal/DismissButton/DismissButton";

export type ApplicationStatusDismissProps = DismissButtonProps;

export const ApplicationStatusDismiss = (
  props: ApplicationStatusDismissProps,
) => <DismissButton {...props} />;

ApplicationStatusDismiss.displayName = "ApplicationStatus.Dismiss";
