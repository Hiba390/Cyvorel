// The fictional product example: one card for each area, holding that area's record.
// The cards pile up as the page is scrolled. Without JavaScript, or with reduced
// motion, they simply follow each other.
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import type * as en from '../../copy.ts';
import { c } from '../../i18n.ts';
import { areaIcons } from './area-icons.ts';
import { RoleChip, Time } from './parts.tsx';
import { SmartLink } from './smart-link.tsx';

/** Where the first card comes to rest, and how much of each covered card stays in view. */
const TOP = 64;
const PEEK = 52;

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function RecordCard({ record, builtDate }: { record: en.ExampleRecord; builtDate: string }) {
  const area = c.solutions.items.find((item) => item.key === record.key)!;
  const Icon = areaIcons[record.key];
  const title = `example-${record.key}-title`;
  const e = c.example;
  return (
    <article className="record" aria-labelledby={title}>
      <header className="record-head">
        <span className="icon-tile">
          <Icon size={18} aria-hidden="true" />
        </span>
        <h3 id={title}>{record.tab}</h3>
        <p className="ribbon">
          {e.ribbon} <Time iso={builtDate} />
        </p>
      </header>

      <div className="record-subject">
        <p className="item-title">{record.heading}</p>
        <p>{c.exampleOrg}</p>
      </div>

      <ol className="stages">
        {record.steps.map((step, i) => {
          const stage = e.stages[i];
          return (
            <li key={stage.name} className={`by-${stage.role}`}>
              <p className="stage-name">{stage.name}</p>
              <p className="stage-role">
                <RoleChip role={stage.role} />
              </p>
              <p className="item-title">{step.title}</p>
              {step.date || step.owner || step.due ? (
                <dl className="facts">
                  {step.date ? (
                    <Fact name={e.dateLabel}>
                      <Time iso={step.date} />
                    </Fact>
                  ) : null}
                  {step.owner ? <Fact name={e.ownerLabel}>{step.owner}</Fact> : null}
                  {step.due ? (
                    <Fact name={e.dueLabel}>
                      <Time iso={step.due} />
                    </Fact>
                  ) : null}
                </dl>
              ) : null}
            </li>
          );
        })}
      </ol>

      <footer className="record-foot">
        <div>
          <h4>{e.openTitle}</h4>
          <ul className="open-list">
            {record.open.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p>{record.caption}</p>
          <p className="record-links">
            <SmartLink href={area.href}>
              {area.link}
              <ArrowUpRight size={16} aria-hidden="true" />
            </SmartLink>
            <SmartLink href="/how-it-works/#example-details" aria-label={e.detailsAria}>
              {e.details}
            </SmartLink>
          </p>
        </div>
      </footer>
    </article>
  );
}

export function ProductExample({ builtDate }: { builtDate: string }) {
  const stack = useRef<HTMLDivElement>(null);

  // Each card rests a little lower than the one before. A card taller than the screen
  // rests higher, so its end can always be read before the next card covers it.
  useEffect(() => {
    const root = stack.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const cards = [...root.querySelectorAll<HTMLElement>('.record')];
    const anchors = [...root.querySelectorAll<HTMLElement>('.record-anchor')];
    const place = () => {
      root.classList.toggle('is-stacking', !reduced.matches);
      cards.forEach((card, i) => {
        const top = Math.min(TOP + i * PEEK, innerHeight - card.offsetHeight - 16);
        card.style.setProperty('--rest', `${top}px`);
        // A link to one card brings it to its resting place.
        anchors[i].style.scrollMarginTop = reduced.matches ? '' : `${Math.max(top, TOP)}px`;
      });
    };
    place();
    const observer = new ResizeObserver(place);
    cards.forEach((card) => observer.observe(card));
    addEventListener('resize', place);
    reduced.addEventListener('change', place);
    return () => {
      observer.disconnect();
      removeEventListener('resize', place);
      reduced.removeEventListener('change', place);
    };
  }, []);

  return (
    <div className="record-stack" ref={stack} data-snap="fine">
      {c.exampleRecords.map((record) => [
        // The anchor stays in place while its card sticks, so links to it stay accurate.
        <span key={`${record.key}-anchor`} id={`example-${record.key}`} className="record-anchor" />,
        <RecordCard key={record.key} record={record} builtDate={builtDate} />,
      ])}
    </div>
  );
}
