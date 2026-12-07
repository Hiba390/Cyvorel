import { ArrowUpRight } from 'lucide-react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import { Band } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';
import { FlipText } from '../components/ui/flip-links.tsx';
import { NextStep, PageHead } from './content.tsx';

const directoryPaths = [
  '/integrations/',
  '/advice/',
  '/about/',
  '/security/',
  '/privacy/',
] as const;

export function Resources({ page }: { page: en.PageCopy }) {
  const [next] = page.sections;
  const how = c.pages['/how-it-works/'];
  // The page's next step is the product example, so it is the first of the two choices.
  const example = page.next === 'primary' ? null : page.next;
  return (
    <main id="main" tabIndex={-1} className="page feature resources">
      <PageHead path="/resources/" title={page.heading} side={<p>{page.lead}</p>} />

      <Band title={next.heading} side={next.paragraphs?.map((text) => <p key={text}>{text}</p>)}>
        <ul className="row-list guides" data-snap>
          {example ? (
            <Reveal as="li" className="guide card">
              <h3>{example.label}</h3>
              <p>{example.text}</p>
              {/* One link into the example for each area. */}
              <ul className="guide-links">
                {c.solutions.items.map((area) => {
                  const Icon = areaIcons[area.key];
                  return (
                    <li key={area.key}>
                      <SmartLink href="/#how">
                        <span className="icon-tile">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="guide-label">
                          <FlipText text={area.title} />
                        </span>
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ) : null}
          <Reveal as="li" className="guide card">
            <h3>{how.heading}</h3>
            <p>{how.lead}</p>
            {/* One link to each step. */}
            <ul className="guide-links">
              {c.how.steps.map((step, i) => (
                <li key={step.title}>
                  <SmartLink href={`/how-it-works/#step-${i + 1}`}>
                    <span className="icon-tile" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="guide-label">
                      <FlipText text={step.title} />
                    </span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </SmartLink>
                </li>
              ))}
            </ul>
          </Reveal>
        </ul>
      </Band>

      <Band className="resources-dir-band" title={c.footer.linksTitle}>
        <ul className="resources-dir" data-snap>
          {directoryPaths.map((href) => {
            const target = c.pages[href];
            return (
              <Reveal as="li" key={href} className="resources-dir-item">
                <SmartLink href={href} className="resources-dir-link">
                  <div className="resources-dir-head">
                    <h3>{target.heading}</h3>
                    <ArrowUpRight className="resources-dir-arrow" size={16} aria-hidden="true" />
                  </div>
                  <p>{target.lead}</p>
                </SmartLink>
              </Reveal>
            );
          })}
        </ul>
      </Band>

      <NextStep page={page} />
    </main>
  );
}
