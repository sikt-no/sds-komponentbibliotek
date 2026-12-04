import { Button, type ButtonProps as SDSButtonLinkProps } from '@sikt/sd3-design-system';
import { type LinkProps } from 'next/link'

interface ButtonLinkProps extends Omit<SDSButtonLinkProps, 'href'> {
  nextLinkProps?: Omit<LinkProps, 'href'>
  href: string
}

export const ButtonLink = ({ href, children, nextLinkProps, ...rest }: ButtonLinkProps) => {
  return (
    <Button {...rest} asChild>
      <TypedLinkWrapper passHref href={href} {...nextLinkProps}>
        {children}
      </TypedLinkWrapper>
    </Button>
  )
}
