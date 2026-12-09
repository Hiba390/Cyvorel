// Resources, as a reading desk: the pages fanned out like files, then two ways to start.
import { ArrowUpRight } from 'lucide-react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import { Closing, HomeCrumb } from '../components/site/page-kit.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';

const directoryPaths = ['/integrations/', '/advice/', '/about/', '/security/', '/privacy/'] as const;

export function Resources({ page }: { page: en.PageCopy }) {
  const [next] = page.sections;
  const how = c.pages['/how-it-works/'];
  // The page's next step is the product example, so it is the first of the two choices.
  const example = page.next === 'primary' ? null : page.next;
  return (
    <main id="main" tabIndex={-1} className="page pg">
      <section className="pg-desk">
        <div className="pg-desk-head">
          <HomeCrumb />
          <h1>{page.heading}</h1>
          <p>{page.lead}</p>
        </div>
        <ul className="pg-fan">
          {directoryPaths.map((href, i) => {
            const target = c.pages[href];
            return (
              <li key={href} style={{ ['--i' as string]: i - 2 }}>
                <SmartLink href={href}>
                  <h2>{target.heading}</h2>
                  <p>{target.lead}</p>
                  <ArrowUpRight size={22} aria-hidden="true" />
                </SmartLink>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="pg-section">
        <Reveal className="pg-row">
          <h2>{next.heading}</h2>
          <div>
            {next.paragraphs?.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </Reveal>

        <div className="pg-reads">
          {example ? (
            <Reveal className="pg-read is-dark">
              <h3>{example.label}</h3>
              <p>{example.text}</p>
              <ul>
                {c.solutions.items.map((area) => {
                  const Icon = areaIcons[area.key];
                  return (
                    <li key={area.key}>
                      <SmartLink href="/#how">
                        <Icon size={20} aria-hidden="true" />
                        <span>{area.title}</span>
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ) : null}
          <Reveal className="pg-read">
            <h3>{how.heading}</h3>
            <p>{how.lead}</p>
            <ul>
              {c.how.steps.map((step, i) => (
                <li key={step.title}>
                  <SmartLink href={`/how-it-works/#step-${i + 1}`}>
                    <b aria-hidden="true">{i + 1}</b>
                    <span>{step.title}</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </SmartLink>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <Closing page={page} />
    </main>
  );
}
