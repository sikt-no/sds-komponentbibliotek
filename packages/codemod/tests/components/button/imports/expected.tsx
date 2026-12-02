import { Button as SdsButton, type ButtonProps } from '@sikt/sd3-design-system';

import type { ButtonGroupProps } from '@sikt/sds-button';

export const Imports = (props: ButtonProps) => (
  <SdsButton.Group position="split">
    <SdsButton>Save</SdsButton>
    <SdsButton asChild variant="secondary"><a href="/">Home</a></SdsButton>
  </SdsButton.Group>
);
