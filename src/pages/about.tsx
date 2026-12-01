import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { Band, RoleList, SolutionCards, StatusChip } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { Accordion } from '../components/ui/accordion.tsx';
import { NextStep, PageHead, SectionText } from './content.tsx';

export function About({ page }: { page: en.PageCopy }) {
  const a = c.about;
  const [company, services] = page.sections;
  return (
    <main id="main" tabIndex={-1} className="page">
      <PageHead path="/about/" title={page.heading} side={<p>{page.lead}</p>}>
        {/* <div className="about-mark" data-snap="self">
          <img src="/cyvorel-logo.svg" alt="" width="440" height="387" />
        </div> */}
      </PageHead>
      <PageHead path="/about/" title={page.heading} side={<p>{page.lead}</p>} />
      <Band title={a.areasTitle} side={<p>{a.areasIntro}</p>}>
        <SolutionCards level={3} />
      </Band>
      <Band title={a.peopleTitle} side={<p>{a.peopleIntro}</p>}>
        <RoleList />
      </Band>
      <Band>
        <Accordion
          level={2}
          snap
          items={[
            {
              value: company.heading,
              title: company.heading,
              content: <SectionText section={company} />,
            },
          ]}
        />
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
