// Integrations, drawn: three ways in, one gate where a person authorises, one place.
import { FileOutput, FileUp, Plug, UserCheck } from 'lucide-react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import type { StatusKey } from '../data/status.ts';
import { statuses } from '../data/status.ts';
import { Closing, Duties, HomeCrumb } from '../components/site/page-kit.tsx';
import { StatusChip } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SectionText } from './content.tsx';

const sourceIcons: Partial<Record<StatusKey, typeof FileUp>> = {
  documentUpload: FileUp,
  supportedExports: FileOutput,
  systemConnections: Plug,
};

export function Integrations({ page }: { page: en.PageCopy }) {
  const [ways, named] = page.sections;
  return (
    <main id="main" tabIndex={-1} className="page pg">
      <section className="pg-flow-hero">
        <div className="pg-flow-head">
          <HomeCrumb />
          <h1>{page.heading}</h1>
          <p>{page.lead}</p>
        </div>

        <div className="pg-flow">
          <div className="pg-sources">
            <h2>{ways.heading}</h2>
            <ul>
              {(ways.statuses ?? []).map((id) => {
                const key = id as StatusKey;
                const Icon = sourceIcons[key] ?? Plug;
                return (
                  // A planned source is drawn dashed: it is not there yet.
                  <li key={key} className={statuses[key].label === 'Planned' ? 'is-planned' : ''}>
                    <Icon strokeWidth={1.4} aria-hidden="true" />
                    <div>
                      <h3>{c.statusText.names[key]}</h3>
                      <StatusChip id={key} withName={false} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <svg className="pg-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[17, 50, 83].map((y) => (
              <path key={y} d={`M0 ${y} C55 ${y} 45 50 100 50`} />
            ))}
          </svg>
          <div className="pg-gate">
            <span aria-hidden="true">
              <UserCheck strokeWidth={1.4} />
            </span>
            {ways.paragraphs?.map((text) => <p key={text}>{text}</p>)}
          </div>
          <div className="pg-wire" aria-hidden="true" />
          <div className="pg-hub" aria-hidden="true">
            <img src="/cyvorel-logo.svg" alt="" width="439" height="387" />
          </div>
        </div>
      </section>

      <section className="pg-section">
        <Reveal className="pg-row">
          <h2>{named.heading}</h2>
          <div>
            <SectionText section={named} />
          </div>
        </Reveal>
      </section>

      <Duties page={page} />
      <Closing page={page} />
    </main>
  );
}
