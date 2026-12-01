// Small pieces and sections shared by the pages. All wording comes from copy.ts.
import { ArrowRight, ArrowUpRight, Bot, Landmark, MessagesSquare, UserCheck, Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { c } from '../../i18n.ts';
import { statuses, type StatusKey } from '../../data/status.ts';
import { LAUNCH_MODE } from '../../config.ts';
import { cn } from '../../lib/utils.ts';
import { Accordion } from '../ui/accordion.tsx';
import { ButtonLink } from '../ui/button.tsx';
import { areaIcons } from './area-icons.ts';
import { Reveal } from './reveal.tsx';
import { SmartLink } from './smart-link.tsx';

export const primaryAction = () => c.actions[LAUNCH_MODE];

export function Time({ iso }: { iso: string }) {
  const [year, month, day] = iso.split('-').map(Number);
  return <time dateTime={iso}>{`${day} ${c.months[month - 1]} ${year}`}</time>;
}

/**
 * Stands where the owner's details will go: made-up sample data, or a note of what is
 * still to come. Publishing checks fail while any of these remain.
 */
export function Placeholder({ text, sample = false }: { text: string; sample?: boolean }) {
  return (
    <span className="placeholder">
      <strong>{sample ? c.ui.sample : c.ui.pending}</strong>
      <span>{text}</span>
    </span>
  );
}

export function StatusChip({ id, withName = true }: { id: StatusKey; withName?: boolean }) {
  const status = statuses[id];
  const tone =
    status.label === 'Available' ? 'ok' : status.label === 'Planned' ? 'unavailable' : 'warn';
  return (
    <span className="status">
      {withName ? <span className="status-name">{c.statusText.names[id]}</span> : null}{' '}
      <span className={`chip chip-${tone}`}>{c.statusText.labels[status.label]}</span>{' '}
      <span className="as-of">
        {c.ui.asOf} <Time iso={status.asOf} />
      </span>
    </span>
  );
}

export function StatusList({ keys }: { keys: readonly string[] }) {
  if (!keys.length) return null;
  return (
    <ul className="status-list">
      {keys.map((key) => (
        <li key={key}>
          <StatusChip id={key as StatusKey} />
        </li>
      ))}
    </ul>
  );
}

export function RoleChip({ role }: { role: 'agent' | 'person' }) {
  const Icon = role === 'agent' ? Bot : UserCheck;
  return (
    <span className={`role role-${role}`}>
      <Icon size={13} aria-hidden="true" />
      {c.roles[role]}
    </span>
  );
}

export function PrimaryButton() {
  const primary = primaryAction();
  return (
    <ButtonLink href={primary.href} data-primary>
      {primary.label}
    </ButtonLink>
  );
}

/**
 * The pattern every section follows: a large title on the left, its subtitle or
 * introduction beside it, then the body underneath at full width.
 */
export function Band({
  title,
  id,
  side,
  children,
  className,
  scene,
}: {
  title?: string;
  /** Used for the heading id and to name the section. */
  id?: string;
  side?: ReactNode;
  children?: ReactNode;
  className?: string;
  scene?: string;
}) {
  const heading = id ? `${id}-title` : undefined;
  return (
    <section
      className={cn('band', className)}
      id={id}
      aria-labelledby={heading}
      data-scene={scene}
    >
      <div className="wrap">
        {title ? (
          <Reveal className="band-head">
            <h2 id={heading}>{title}</h2>
            {side ? <div className="band-side">{side}</div> : null}
          </Reveal>
        ) : null}
        {children ? <div className="band-body">{children}</div> : null}
      </div>
    </section>
  );
}

export function SolutionCards({ level }: { level: 2 | 3 }) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <ul className="solution-list" data-snap>
      {c.solutions.items.map((solution) => {
        const Icon = areaIcons[solution.key];
        return (
          <Reveal as="li" key={solution.key} className="solution card" data-area={solution.key}>
            <span className="icon-tile">
              <Icon size={22} aria-hidden="true" />
            </span>
            <Heading>{solution.title}</Heading>
            <p>{solution.example}</p>
            <SmartLink className="more" href={solution.href}>
              {solution.link}
              <ArrowUpRight size={17} aria-hidden="true" />
            </SmartLink>
          </Reveal>
        );
      })}
    </ul>
  );
}

export function StepDetail({ step }: { step: (typeof c.how.steps)[number] }) {
  return (
    <>
      <p>{step.body}</p>
      <p className="roles">
        {step.roles.map((role) => (
          <RoleChip key={role} role={role} />
        ))}
      </p>
      <StatusList keys={step.statuses} />
    </>
  );
}

const stepNumber = (index: number) => (
  <span className="step-number" aria-hidden="true">
    {index + 1}
  </span>
);

/** The six steps as cards, all open, so the 3D loop can follow them on the home page. */
export function StepCards() {
  return (
    <ol className="steps" data-snap>
      {c.how.steps.map((step, i) => (
        <Reveal as="li" key={step.title} className="step card" data-step={i}>
          {stepNumber(i)}
          <div>
            <h3>{step.title}</h3>
            <StepDetail step={step} />
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

/** One icon for each row of c.how.who, in the same order. */
const roleIcons = [Bot, UserCheck, MessagesSquare, Wrench, Landmark];

/** Who does what, as icon rows for the About and How it works pages. */
export function RoleRows() {
  return (
    <ul className="row-list" data-snap>
      {c.how.who.map((who, i) => {
        const Icon = roleIcons[i];
        return (
          <Reveal as="li" key={who.name} className="list-row role-row card">
            <span className="icon-tile">
              <Icon size={22} aria-hidden="true" />
            </span>
            <div>
              <h3>{who.name}</h3>
              <p>{who.text}</p>
              {'status' in who && who.status ? (
                <StatusChip id={who.status} withName={false} />
              ) : null}
            </div>
            {/* Shown only where the first two roles sit side by side. */}
            {i === 0 ? <ArrowRight className="handoff" size={22} aria-hidden="true" /> : null}
          </Reveal>
        );
      })}
    </ul>
  );
}

export function RoleList() {
  return (
    <Reveal as="dl" className="roles-table card" data-snap>
      {c.how.who.map((who) => (
        <div key={who.name}>
          <dt>{who.name}</dt>
          <dd>
            {who.text}
            {'status' in who && who.status ? (
              <>
                {' '}
                <StatusChip id={who.status} withName={false} />
              </>
            ) : null}
          </dd>
        </div>
      ))}
    </Reveal>
  );
}

export function ServiceCards({ level }: { level: 2 | 3 }) {
  const a = c.advice;
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <>
      <ul className="service-list" data-snap>
        {a.services.map((service) => (
          <Reveal as="li" key={service.title} className="service card">
            <Heading>{service.title}</Heading>
            <p className="muted">{service.expanded}</p>
            <p className="service-status">
              <span className="visually-hidden">{a.availabilityLabel}: </span>
              <StatusChip id={service.status} withName={false} />
            </p>
            <dl className="provider">
              <dt>{a.providerLabel}</dt>
              <dd>
                <Placeholder text={service.provider} sample />
              </dd>
            </dl>
            <Accordion
              open={[]}
              items={[
                {
                  value: 'includes',
                  title: (
                    <>
                      {a.includesLabel}
                      <span className="visually-hidden">: {service.title}</span>
                    </>
                  ),
                  content: <p>{service.includes}</p>,
                },
              ]}
            />
          </Reveal>
        ))}
      </ul>
      <p className="note">{a.independent}</p>
    </>
  );
}
