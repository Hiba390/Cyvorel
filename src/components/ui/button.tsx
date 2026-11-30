import { cva, type VariantProps } from 'class-variance-authority';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils.ts';
import { SmartLink, type SmartLinkProps } from '../site/smart-link.tsx';

const button = cva('button', {
  variants: { variant: { primary: '', secondary: 'button-secondary' } },
  defaultVariants: { variant: 'primary' },
});

/** A real link styled as a button. */
export function ButtonLink({
  className,
  variant,
  children,
  ...props
}: SmartLinkProps & VariantProps<typeof button>) {
  return (
    <SmartLink className={cn(button({ variant }), className)} {...props}>
      {children}
      <ArrowRight className="button-arrow" size={18} aria-hidden="true" />
    </SmartLink>
  );
}
