// Radix accordion. Closed panels stay in the page (forceMount), so all text is in the
// HTML and is shown when JavaScript is off. CSS animates opening and closing.
import { Accordion as Primitive } from 'radix-ui';
import { Plus } from 'lucide-react';
import { useLenis } from 'lenis/react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/utils.ts';

export interface AccordionEntry {
  value: string;
  /** Text of the heading that opens the panel. */
  title: ReactNode;
  /** Decoration before the title, such as a number or an icon. */
  lead?: ReactNode;
  content: ReactNode;
}

export function Accordion({
  items,
  level = 3,
  open,
  className,
  snap,
}: {
  items: AccordionEntry[];
  /** Heading level of the item titles. */
  level?: 2 | 3;
  /** Values that start open. The first item by default. */
  open?: string[];
  className?: string;
  /** Seats the items on the background grid. */
  snap?: boolean;
}) {
  const Heading = level === 2 ? 'h2' : 'h3';
  const lenis = useLenis();
  return (
    <Primitive.Root
      type="multiple"
      defaultValue={open ?? items.slice(0, 1).map((item) => item.value)}
      className={cn('accordion', className)}
      data-snap={snap || undefined}
    >
      {items.map((item) => (
        <Primitive.Item key={item.value} value={item.value} className="accordion-item">
          <Primitive.Header asChild>
            <Heading className="accordion-heading">
              <Primitive.Trigger className="accordion-trigger">
                {item.lead}
                <span className="accordion-title">{item.title}</span>
                <Plus className="accordion-icon" size={20} aria-hidden="true" />
              </Primitive.Trigger>
            </Heading>
          </Primitive.Header>
          <Primitive.Content
            forceMount
            className="accordion-content"
            // Smooth scrolling learns the new page height once the panel has settled.
            onTransitionEnd={(event) => {
              if (event.propertyName === 'grid-template-rows') lenis?.resize();
            }}
          >
            <div className="accordion-clip">
              <div className="accordion-body">{item.content}</div>
            </div>
          </Primitive.Content>
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}
