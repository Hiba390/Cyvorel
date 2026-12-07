import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { Band, RoleList, StatusList, StepDetail } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';
import { Accountability, NextStep, PageHead } from './content.tsx';

/** Dashed for agent work, solid for a person's, and both where they share a step. */
const kind = (roles: readonly string[]) =>
  roles.length > 1 ? 'is-shared' : roles[0] === 'agent' ? 'is-agent' : 'is-person';

export function HowItWorks({ page }: { page: en.PageCopy }) {
  const details = c.exampleDetails;
  return (
    <main id="main" tabIndex={-1} className="page feature how">
      <PageHead path="/how-it-works/" title={page.heading} side={<p>{page.lead}</p>}>
        {/* The whole cycle at a glance. Each entry jumps to its step. */}
        <nav className="head-aside cycle" aria-label={c.how.title}>
          <ol>
            {c.how.steps.map((step, i) => (
              <li key={step.title} className={kind(step.roles)}>
                <SmartLink href={`/how-it-works/#step-${i + 1}`}>
                  <span className="flow-number" aria-hidden="true">
                    {i + 1}
                  </span>
                  {step.title}
                </SmartLink>
              </li>
            ))}
          </ol>
        </nav>
      </PageHead>

      <Band className="how-steps-band" id="steps" title={c.how.title} side={<p>{c.how.intro}</p>}>
        <ol className="how-steps-grid" data-snap>
          {c.how.steps.map((step, i) => (
            <Reveal
              as="li"
              key={step.title}
              id={`step-${i + 1}`}
              className={`how-step-card card ${kind(step.roles)}`}
            >
              <div className="how-step-top">
                <span className="flow-number" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{step.title}</h3>
              </div>
              <StepDetail step={step} />
            </Reveal>
          ))}
        </ol>
      </Band>

      <Band className="who" title={c.how.whoTitle}>
        <RoleList />
      </Band>

      <Band className="split prose-split" id="example-details" title={details.heading}>
        {details.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <StatusList keys={details.statuses} />
      </Band>

      <Accountability page={page} />
      <NextStep page={page} />
    </main>
  );
}
