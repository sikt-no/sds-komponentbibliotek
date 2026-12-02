import { Button as SdsButton, ButtonLink, type ButtonProps } from '@sikt/sds-button';
import { ButtonGroup } from '@sikt/sds-button';
import type { ButtonGroupProps } from '@sikt/sds-button';

export const Imports = (props: ButtonProps) => (
  <ButtonGroup>
    <SdsButton variant="strong">Save</SdsButton>
    <ButtonLink href="/">Home</ButtonLink>
  </ButtonGroup>
);
