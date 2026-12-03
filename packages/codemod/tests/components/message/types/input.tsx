import { Alert, type AlertProps, MessageButton } from "@sikt/sds-message";
import type { ApplicationStatusProps } from "@sikt/sds-message";

export const A = (props: AlertProps) => (
  <Alert {...props} callToAction={<MessageButton>Retry</MessageButton>} />
);
export type B = ApplicationStatusProps;
