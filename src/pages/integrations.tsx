import { Eye, FileOutput, FileUp, PenLine, Plug, Stamp, UserCheck } from 'lucide-react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import type { StatusKey } from '../data/status.ts';
import { statuses } from '../data/status.ts';
import { Band, StatusChip } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { NextStep, PageHead, SectionText } from './content.tsx';

const sourceIcons: Partial<Record<StatusKey, typeof FileUp>> = {
  documentUpload: FileUp,
  supportedExports: FileOutput,
  systemConnections: Plug,
};

export function Integrations({ page }: { page: en.PageCopy }) {
  const [ways, named] = page.sections;
  const a = c.accountability;
  const who = page.accountability;
  const roles = who
    ? [
        { label: a.performs, text: who.performs, Icon: PenLine },
        { label: a.reviews, text: who.reviews, Icon: Eye },
        { label: a.approves, text: who.approves, Icon: Stamp },
      ]
    : [];
  return (
    <main id="main" tabIndex={-1} className="page integrations">
      <PageHead path="/integrations/" title={page.heading} side={<p>{page.lead}</p>} />

      <Band className="sources" title={ways.heading}>
        <ul className="row-list source-list" data-snap>
          {(ways.statuses ?? []).map((id) => {
            const key = id as StatusKey;
            const Icon = sourceIcons[key] ?? Plug;
            return (
              <Reveal
                as="li"
                key={key}
                // A planned source is drawn dashed: it is not there yet.
                className={`source card${statuses[key].label === 'Planned' ? ' is-planned' : ''}`}
              >
                <span className="icon-tile">
                  <Icon size={30} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <h3>{c.statusText.names[key]}</h3>
                <StatusChip id={key} withName={false} />
              </Reveal>
            );
          })}
        </ul>
        {/* All three ways pass the same gate. */}
        <div className="source-gate">
          <span className="icon-tile">
            <UserCheck size={22} aria-hidden="true" />
          </span>
          {ways.paragraphs?.map((text) => <p key={text}>{text}</p>)}
        </div>
      </Band>

      <Band className="split prose-split" title={named.heading}>
        <SectionText section={named} />
      </Band>

      {who ? (
        <Band className="split" title={a.title}>
          <dl className="row-list" data-snap>
            {roles.map(({ label, text, Icon }) => (
              <Reveal key={label} className="list-row card">
                <span className="icon-tile">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div>
                  <dt>{label}</dt>
                  <dd>{text}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </Band>
      ) : null}

      <NextStep page={page} />
    </main>
  );
}
