import { StatusMessage, type StatusMessageProps as AlertProps } from "@sikt/sd3-design-system";
import { MessageButton } from "@sikt/sds-message";
import type { ApplicationStatusProps } from "@sikt/sd3-design-system";

export const A = (props: AlertProps) => (
  <StatusMessage role="alert" {...props}><StatusMessage.Body><MessageButton>Retry</MessageButton></StatusMessage.Body></StatusMessage>
);
export type B = ApplicationStatusProps;
