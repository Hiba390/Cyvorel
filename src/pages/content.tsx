// Every page other than the home page: a page head, its sections and one next step.
import { ArrowLeft, Eye, PenLine, Stamp } from 'lucide-react';
import type { ReactNode } from 'react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { ENQUIRY_EMAIL } from '../config.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import {
  Band,
  PrimaryButton,
  primaryAction,
  RoleList,
  ServiceCards,
  SolutionCards,
  StatusList,
  StepAccordion,
  Todo,
} from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';
import { Accordion } from '../components/ui/accordion.tsx';
import { ButtonLink } from '../components/ui/button.tsx';
import { About } from './about.tsx';

/** A solid brand-green house. The door takes the page colour: white, or near black in dark. */
function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3 21.5 10.8H20.3V21H3.7V10.8H2.5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9.4 21.9V15.4Q9.4 14.4 10.4 14.4H13.6Q14.6 14.4 14.6 15.4V21.9Z" fill="var(--bg)" />
    </svg>
  );
}

export function PageHead({
  path,
  title,
  side,
  children,
}: {
  path: string;
  title: string;
  side: ReactNode;
  children?: ReactNode;
}) {
  const inSolutions = path.startsWith('/solutions/') && path !== '/solutions/';
  return (
    <div className="wrap page-top">
      <p className="crumbs">
        {inSolutions ? (
          // A solution area goes back one level. The Solutions page leads on to home.
          <SmartLink className="back-link" href="/solutions/" aria-label={c.ui.backToSolutions}>
            <ArrowLeft size={20} aria-hidden="true" />
          </SmartLink>
        ) : (
          <SmartLink className="home-link" href="/" aria-label={c.ui.breadcrumbHome}>
            <HomeIcon />
          </SmartLink>
        )}
      </p>
      <div className="page-head">
        <h1>{title}</h1>
        <div className="band-side">{side}</div>
      </div>
      {children}
    </div>
  );
}

/** Moves between the five solution areas. */
function AreaSwitcher({ path }: { path: string }) {
  return (
    <nav className="area-switcher" aria-label={c.ui.areas}>
      <ul>
        {c.solutions.items.map((item) => {
          const Icon = areaIcons[item.key];
          return (
            <li key={item.key}>
              <SmartLink href={item.href} aria-current={path === item.href ? 'page' : undefined}>
                <Icon size={17} aria-hidden="true" />
                {item.title}
              </SmartLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SectionText({ section }: { section: en.Section }) {
  return (
    <>
      {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
      {section.list ? (
        <ul>
          {section.list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      <StatusList keys={section.statuses ?? []} />
      {section.todo?.map((text) => (
        <p key={text}>
          <Todo text={text} />
        </p>
      ))}
    </>
  );
}

/** The single next step that closes a page. */
export function NextStep({ page }: { page: en.PageCopy }) {
  return (
    <Band
      title={c.ui.nextStep}
      className="band-next"
      side={
        page.next === 'primary' ? (
          <>
            <p>{primaryAction().note}</p>
            <p className="cta-row">
              <PrimaryButton />
            </p>
          </>
        ) : (
          <>
            <p>{page.next.text}</p>
            <p className="cta-row">
              <ButtonLink href={page.next.href}>{page.next.label}</ButtonLink>
            </p>
          </>
        )
      }
    />
  );
}

function Accountability({ page }: { page: en.PageCopy }) {
  const a = c.accountability;
  const who = page.accountability;
  if (!who) return null;
  const columns = [
    { label: a.performs, text: who.performs, Icon: PenLine },
    { label: a.reviews, text: who.reviews, Icon: Eye },
    { label: a.approves, text: who.approves, Icon: Stamp },
  ];
  return (
    <Band title={a.title}>
      <dl className="accountability" data-snap>
        {columns.map(({ label, text, Icon }) => (
          <Reveal key={label} className="card">
            <dt>
              <span className="icon-tile">
                <Icon size={20} aria-hidden="true" />
              </span>
              {label}
            </dt>
            <dd>{text}</dd>
          </Reveal>
        ))}
      </dl>
    </Band>
  );
}

function Extras({ path }: { path: string }) {
  if (path === '/solutions/') {
    return (
      <Band>
        <SolutionCards level={2} />
      </Band>
    );
  }
  if (path === '/advice/') {
    return (
      <Band>
        <ServiceCards level={2} />
      </Band>
    );
  }
  if (path !== '/how-it-works/') return null;
  const details = c.exampleDetails;
  return (
    <>
      <Band title={c.how.title} id="steps" side={<p>{c.how.intro}</p>}>
        <StepAccordion />
      </Band>
      <Band title={c.how.whoTitle}>
        <RoleList />
      </Band>
      <Band
        id="example-details"
        title={details.heading}
        side={
          <>
            {details.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <StatusList keys={details.statuses} />
          </>
        }
      />
    </>
  );
}

export function ContentPage({ path }: { path: string }) {
  const page = c.pages[path];
  if (path === '/about/') return <About page={page} />;
  return (
    <main id="main" tabIndex={-1} className="page">
      <PageHead
        path={path}
        title={page.heading}
        side={
          <>
            <p>{page.lead}</p>
            {path === '/contact/' || path === '/request-access/' ? (
              <p className="contact">
                {c.contactEmail.label}{' '}
                {ENQUIRY_EMAIL ? (
                  <a href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a>
                ) : (
                  <Todo text={c.contactEmail.todo} />
                )}
              </p>
            ) : null}
          </>
        }
      >
        {path.startsWith('/solutions/') && path !== '/solutions/' ? (
          <AreaSwitcher path={path} />
        ) : null}
      </PageHead>
      <Extras path={path} />
      {page.sections.length ? (
        <Band>
          <Accordion
            // A new set for each page, so the first section starts open.
            key={path}
            level={2}
            snap
            items={page.sections.map((section) => ({
              value: section.heading,
              title: section.heading,
              content: <SectionText section={section} />,
            }))}
          />
        </Band>
      ) : null}
      <Accountability page={page} />
      <NextStep page={page} />
    </main>
  );
}

export function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="page">
      <PageHead
        path="/404"
        title={c.notFound.heading}
        side={
          <>
            <p>{c.notFound.lead}</p>
            <p className="cta-row">
              <ButtonLink href="/">{c.notFound.link}</ButtonLink>
            </p>
          </>
        }
      />
    </main>
  );
}
