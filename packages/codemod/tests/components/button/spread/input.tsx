import {
  ButtonLink as SdsButtonLink,
  type ButtonLinkProps as SDSButtonLinkProps,
} from '@sikt/sds-button'
import { type LinkProps } from 'next/link'

interface ButtonLinkProps extends Omit<SDSButtonLinkProps, 'href'> {
  nextLinkProps?: Omit<LinkProps, 'href'>
  href: string
}

export const ButtonLink = ({ href, children, nextLinkProps, ...rest }: ButtonLinkProps) => {
  return (
    <SdsButtonLink {...rest} asChild>
      <TypedLinkWrapper passHref href={href} {...nextLinkProps}>
        {children}
      </TypedLinkWrapper>
    </SdsButtonLink>
  )
}
