import { ArrowUpRight } from 'lucide-react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import { HeadLogo } from '../components/site/head-logo.tsx';
import { Band, RoleRows, StatusChip } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';
import { NextStep, PageHead, SectionText } from './content.tsx';

export function About({ page }: { page: en.PageCopy }) {
  const a = c.about;
  const [company, services] = page.sections;
  return (
    <main id="main" tabIndex={-1} className="page feature about">
      <PageHead path="/about/" title={page.heading} side={<p>{page.lead}</p>}>
        <HeadLogo />
      </PageHead>

      <Band className="split" title={a.areasTitle} side={<p>{a.areasIntro}</p>}>
        <ul className="row-list" data-snap>
          {c.solutions.items.map((solution) => {
            const Icon = areaIcons[solution.key];
            return (
              <Reveal as="li" key={solution.key} className="list-row area-row card">
                <span className="icon-tile">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div>
                  <h3>{solution.title}</h3>
                  <p>{solution.example}</p>
                  <SmartLink className="more" href={solution.href}>
                    {solution.link}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </SmartLink>
                </div>
              </Reveal>
            );
          })}
        </ul>
          </Band>

          <Band className="people" title={a.peopleTitle} side={<p>{a.peopleIntro}</p>}>
            <RoleRows />
          </Band>

          <Band className="split prose-split prose-seamless" title={company.heading}>
            <SectionText section={company} />
          </Band>

          <Band
            title={services.heading}
            side={
              <>
                <p>{a.servicesNote}</p>
                <SectionText section={services} />
              </>
            }
          >
            <ul className="service-list" data-snap>
              {c.advice.services.map((service) => (
                <Reveal as="li" key={service.title} className="service card">
                  <h3>{service.title}</h3>
                  <p className="muted">{service.expanded}</p>
                  <StatusChip id={service.status} withName={false} />
                </Reveal>
              ))}
            </ul>
          </Band>

          <NextStep page={page} />
        </main>
        );
}
