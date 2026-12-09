// One of the five solution pages: its coin, then one sample record followed down a line.
import { Bot, UserCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import { Closing, Duties, HomeCrumb, useFilm } from '../components/site/page-kit.tsx';
import { Time } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';
import { cn } from '../lib/utils.ts';
import { SectionText } from './content.tsx';

/** The record's five stages. The line is drawn down them as the page is scrolled. */
function RecordLine({ record }: { record: en.ExampleRecord }) {
  const list = useRef<HTMLOListElement>(null);
  const film = useFilm();

  useEffect(() => {
    const el = list.current;
    if (!film || !el) return;
    const items = Array.from(el.children) as HTMLElement[];
    let raf = 0;
    const paint = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      const reach = innerHeight * 0.68 - box.top;
      el.style.setProperty('--drawn', String(Math.max(0, Math.min(1, reach / box.height))));
      items.forEach((item) => item.toggleAttribute('data-on', item.offsetTop + 30 < reach));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, [film, record]);

  return (
    <ol ref={list} className={cn('pg-line', film && 'is-film')}>
      {record.steps.map((step, i) => {
        const stage = c.example.stages[i];
        const Icon = stage.role === 'agent' ? Bot : UserCheck;
        return (
          <li key={stage.name}>
            <span className={`pg-node is-${stage.role}`} aria-hidden="true">
              <Icon strokeWidth={1.5} />
            </span>
            <div className="pg-slip">
              <p className="pg-stage">
                <strong>{stage.name}</strong>
                <span>{c.roles[stage.role]}</span>
              </p>
              <h3>{step.title}</h3>
              {step.date || step.owner ? (
                <dl>
                  {step.date ? (
                    <div>
                      <dt>{c.example.dateLabel}</dt>
                      <dd>
                        <Time iso={step.date} />
                      </dd>
                    </div>
                  ) : null}
                  {step.owner ? (
                    <div>
                      <dt>{c.example.ownerLabel}</dt>
                      <dd>{step.owner}</dd>
                    </div>
                  ) : null}
                  {step.due ? (
                    <div>
                      <dt>{c.example.dueLabel}</dt>
                      <dd>
                        <Time iso={step.due} />
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Solution({ path, page }: { path: string; page: en.PageCopy }) {
  const area = c.solutions.items.find((item) => item.href === path) ?? c.solutions.items[0];
  const record = c.exampleRecords.find((item) => item.key === area.key);
  const Icon = areaIcons[area.key];

  return (
    <main id="main" tabIndex={-1} className="page pg">
      <section className="pg-hero">
        <div className="pg-hero-text">
          <HomeCrumb />
          <h1>{page.heading}</h1>
          <p>{page.lead}</p>
        </div>
        <div className="pg-coin" aria-hidden="true">
          <Icon strokeWidth={1.25} />
        </div>
        <nav className="pg-switch" aria-label={c.ui.areas}>
          <ul>
            {c.solutions.items.map((item) => {
              const ItemIcon = areaIcons[item.key];
              return (
                <li key={item.key}>
                  <SmartLink href={item.href} aria-current={path === item.href ? 'page' : undefined}>
                    <ItemIcon size={18} aria-hidden="true" />
                    {item.title.split(/[,،]/)[0]}
                  </SmartLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </section>

      {record ? (
        <section className="pg-section pg-record">
          <Reveal className="pg-record-head">
            <span className="pg-tag">{c.ui.sample}</span>
            <h2 className="pg-title">{c.example.title}</h2>
            <p>{record.heading}</p>
            <div className="pg-open">
              <strong>{c.example.openTitle}</strong>
              <ul>
                {record.open.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </Reveal>
          <RecordLine record={record} />
        </section>
      ) : null}

      <section className="pg-section">
        {page.sections.map((section) => (
          <Reveal key={section.heading} className="pg-row">
            <h2>{section.heading}</h2>
            <div>
              <SectionText section={section} />
            </div>
          </Reveal>
        ))}
      </section>

      <Duties page={page} />
      <Closing page={page} />
    </main>
  );
}
