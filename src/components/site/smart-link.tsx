import { Link } from 'react-router';
import type { AnchorHTMLAttributes, Ref } from 'react';

export type SmartLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

/** Pages of this site change without a reload. Other addresses behave as usual. */
export function SmartLink({ href, children, ...props }: SmartLinkProps) {
  return href.startsWith('/') && !href.startsWith('//') ? (
    <Link to={href} {...props}>
      {children}
    </Link>
  ) : (
    <a href={href} {...props}>
      {children}
    </a>
  );
}
