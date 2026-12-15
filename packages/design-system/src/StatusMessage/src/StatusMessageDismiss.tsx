import {
  DismissButton,
  type DismissButtonProps,
} from "../../_internal/DismissButton/DismissButton";

export type StatusMessageDismissProps = DismissButtonProps;

export const StatusMessageDismiss = (props: StatusMessageDismissProps) => (
  <DismissButton {...props} />
);

StatusMessageDismiss.displayName = "StatusMessage.Dismiss";
