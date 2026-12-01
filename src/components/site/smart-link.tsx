import { Link } from 'react-router';
import { Children, type AnchorHTMLAttributes, type Ref } from 'react';
import { FlipText } from '../ui/flip-links.tsx';

export type SmartLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

/**
 * Pages of this site change without a reload. Other addresses behave as usual. Text
 * given to the link rolls on hover; icons and other elements stay as they are.
 */
export function SmartLink({ href, children: content, ...props }: SmartLinkProps) {
  const children = Children.map(content, (child) =>
    typeof child === 'string' && child.trim() ? <FlipText text={child} /> : child,
  );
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
