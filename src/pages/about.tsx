import { ArrowUpRight } from 'lucide-react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import { Band, StatusChip } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';
import { NextStep, PageHead, SectionText } from './content.tsx';

export function About({ page }: { page: en.PageCopy }) {
  const a = c.about;
  const [company, services] = page.sections;

  return (
    <main id="main" tabIndex={-1} className="page feature about">
      <PageHead
        path="/about/"
        title={page.heading}
        side={
          <>
            <p className="about-hero-statement">{a.headline}</p>
            <p>{page.lead}</p>
          </>
        }
      />

      {/* Light accountability band: clean hairline breakdown */}
      <section className="band about-accountability" aria-labelledby="about-people-title">
        <div className="wrap about-acc-grid">
          <Reveal className="about-acc-head">
            <h2 id="about-people-title">{a.peopleTitle}</h2>
            <p>{a.peopleIntro}</p>
          </Reveal>
          <dl className="about-acc-list" data-snap>
            {c.how.who.map((who, i) => (
              <div key={who.name} className="about-acc-row">
                <dt>
                  <span
                    className={i === 0 ? 'about-role-dot is-dashed' : 'about-role-dot is-solid'}
                    aria-hidden="true"
                  />
                  {who.name}
                </dt>
                <dd>
                  <span>{who.text}</span>
                  {'status' in who && who.status ? (
                    <StatusChip id={who.status} withName={false} />
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Open white hairline pillars: five solution areas */}
      <Band className="about-areas-band" title={a.areasTitle} side={<p>{a.areasIntro}</p>}>
        <ul className="about-pillars" data-snap>
          {c.solutions.items.map((solution) => {
            const Icon = areaIcons[solution.key];
            return (
              <Reveal as="li" key={solution.key} className="about-pillar">
                <SmartLink href={solution.href} className="about-pillar-link">
                  <span className="about-pillar-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div className="about-pillar-head">
                    <h3>{solution.title}</h3>
                    <ArrowUpRight className="about-pillar-arrow" size={16} aria-hidden="true" />
                  </div>
                  <p>{solution.short}</p>
                </SmartLink>
              </Reveal>
            );
          })}
        </ul>
      </Band>

      {/* Soft neutral split: ecosystem & independent advisory services */}
      <section className="band about-wash" aria-label={company.heading}>
        <div className="wrap about-split-grid">
          <Reveal className="about-split-col">
            <h2>{company.heading}</h2>
            <div className="about-editorial-copy">
              <SectionText section={company} />
            </div>
          </Reveal>

          <Reveal className="about-split-col">
            <h2>{services.heading}</h2>
            <p className="about-split-intro">{a.servicesNote}</p>
            <ul className="about-service-rows">
              {c.advice.services.map((service) => (
                <li key={service.title} className="about-service-row">
                  <div>
                    <strong>{service.title}</strong>
                    <span className="muted">{service.expanded}</span>
                  </div>
                  <StatusChip id={service.status} withName={false} />
                </li>
              ))}
            </ul>
            <div className="about-editorial-copy">
              <SectionText section={services} />
            </div>
          </Reveal>
        </div>
      </section>

      <NextStep page={page} />
    </main>
  );
}
