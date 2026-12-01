/**
 * HowSection.tsx
 * "A typical review cycle" for the Cyvorel homepage.
 *
 * Idea: the Handoff Board. One example record travels through the six
 * steps of the review cycle. Two lanes show who has it: AI agents or a
 * person. As each step scrolls into view, the record hops to the right
 * lane and the file card below gains one fact, tagged with who added it.
 *
 * Needs: react, gsap (npm i gsap). Brand colour is #0a4c41.
 * All text is real DOM. The board is decoration (aria-hidden); the
 * ordered list carries the same facts for screen readers.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Actor = 'agent' | 'person';

type Step = {
  title: string;
  body: string;
  agent: string;
  person: string;
  lane: Actor; // who has the record during this step
  field: { label: string; value: string; by: Actor };
};

const copy = {
  title: 'A typical review cycle',
  intro:
    'Most programmes run through a cycle like this one. Not every programme needs an adviser, a board pack or an external auditor, and only the areas in scope take part.',
  legendLabel: 'How to read the board',
  legendAgent: 'An AI agent helps. It never approves its own work.',
  legendPerson: 'A person decides and holds the accountable role.',
  example: 'Example: access review for the finance system',
  exampleNote: 'Example data, built 1 December 2026',
  whoTitle: 'Who does what',
  whoIntro:
    'You can use Cyvorel on your own, bring your own adviser, or contract an adviser service where one is offered. The independent auditor is always separate.',
  who: [
    {
      name: 'Cyvorel software and its AI agents',
      text: 'Organise records, gather and map evidence, draft reports and follow up on actions. They dont approve their own work.',
    },
    {
      name: 'Your team',
      text: 'Confirms scope, authorises access, reviews evidence and approves outcomes. An internal reviewer isnt an external auditor.',
    },
    {
      name: 'A vCISO or vDPO adviser',
      text: 'A virtual chief information security officer or data protection officer: a person, not software. They help plan and run agreed work.',
    },
    {
      name: 'Independent auditors and certification bodies',
      text: 'Run their own engagements. Access a customer shares doesnt mean they accept the evidence.',
    },
  ],
};

const steps: Step[] = [
  {
    title: 'Set the scope',
    body: 'Choose what the review covers and complete the required approvals.',
    agent: 'Nothing yet. Agents wait for the scope.',
    person: 'The security lead confirms the review covers the finance system for Q3.',
    lane: 'person',
    field: { label: 'Scope', value: 'Finance system, Q3', by: 'person' },
  },
  {
    title: 'Gather records',
    body: 'Add documents, supported exports or available system connections, each shown with its current status.',
    agent: 'Collects the uploaded user access export and notes its source and date.',
    person: 'Uploads the export from the finance system.',
    lane: 'agent',
    field: { label: 'Evidence', value: 'Access export, uploaded 12 Oct', by: 'agent' },
  },
  {
    title: 'Review evidence',
    body: 'Check how the records support the requirements and record your assessment.',
    agent: 'Suggests the matching requirement and drafts a note on what the export shows.',
    person: 'Reads the export and decides: the evidence is enough, with one exception.',
    lane: 'person',
    field: { label: 'Decision', value: 'Enough, with one exception', by: 'person' },
  },
  {
    title: 'Assign actions',
    body: 'Give confirmed gaps an owner and a due date.',
    agent: 'Follows up with the owner if the action becomes overdue.',
    person: 'Gives the exception to the IT lead, due 30 November.',
    lane: 'agent',
    field: { label: 'Action', value: 'IT lead, due 30 Nov', by: 'person' },
  },
  {
    title: 'Prepare the review',
    body: 'Bring evidence, open actions and decisions together for management or your auditor.',
    agent: 'Assembles the evidence, the open action and the decision into one pack, marked as a current view.',
    person: 'Checks the pack before it goes to management.',
    lane: 'agent',
    field: { label: 'Pack', value: 'In management pack, current view', by: 'agent' },
  },
  {
    title: 'Check the result',
    body: 'Confirm whether the actions worked and record any further work.',
    agent: 'Reminds the owner when the check is due.',
    person: 'Confirms whether the fix worked. Until then the item stays open.',
    lane: 'person',
    field: { label: 'Check', value: 'Open until the effectiveness check', by: 'person' },
  },
];

const laneInfo: Record<Actor, string> = {
  agent: 'AI agents',
  person: 'A person',
};

type Pt = { x: number; y: number };

function Node({ kind }: { kind: Actor }) {
  return <span className={`node node-${kind}`} aria-hidden="true" />;
}

export function HowSection() {
  const [active, setActive] = useState(0);
  const [pts, setPts] = useState<Pt[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const lanesRef = useRef<HTMLDivElement>(null);
  const stationRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const tokenRef = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const reduce = useRef(false);

  // Measure the station centres so the token and route follow the layout.
  useLayoutEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = lanesRef.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const next = stationRefs.current.map((s) => {
        const r = s!.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
      setPts(next);
      setSize({ w: box.width, h: box.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The ring hops to the active station.
  useEffect(() => {
    const p = pts[active];
    if (!p || !tokenRef.current) return;
    gsap.to(tokenRef.current, {
      x: p.x,
      y: p.y,
      duration: reduce.current || !placed.current ? 0 : 0.7,
      ease: 'power2.inOut',
    });
    placed.current = true;
  }, [active, pts]);

  // Whichever step is in the middle of the screen becomes active.
  useEffect(() => {
    const ctx = gsap.context(() => {
      stepRefs.current.forEach((li, i) => {
        if (!li) return;
        ScrollTrigger.create({
          trigger: li,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  const current = steps[active];

  return (
    <section id="how" className="band hb" aria-labelledby="how-title" data-scene="how">
      <style>{css}</style>

      <div className="row row-blur">
        <div className="cell cell-6">
          <h2 id="how-title">{copy.title}</h2>
        </div>
        <div className="cell cell-6">
          <p>{copy.intro}</p>
          <ul className="legend" aria-label={copy.legendLabel}>
            <li>
              <Node kind="agent" />
              {copy.legendAgent}
            </li>
            <li>
              <Node kind="person" />
              {copy.legendPerson}
            </li>
          </ul>
        </div>
      </div>

      <div className="row hb-stage">
        <div className="cell cell-7 hb-view">
          <div className="hb-board" aria-hidden="true">
            <p className="hb-caption">{copy.example}</p>

            <div className="hb-lanes" ref={lanesRef}>
              <svg className="hb-route" width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}>
                {pts.slice(0, -1).map((a, k) => (
                  <line
                    key={k}
                    x1={a.x}
                    y1={a.y}
                    x2={pts[k + 1].x}
                    y2={pts[k + 1].y}
                    className={k < active ? 'is-done' : ''}
                  />
                ))}
              </svg>

              {(['agent', 'person'] as Actor[]).map((lane) => (
                <div className={`hb-lane hb-lane-${lane}`} key={lane}>
                  <span className="hb-lane-name">
                    <Node kind={lane} />
                    {laneInfo[lane]}
                  </span>
                  <div className="hb-slots">
                    {steps.map((s, i) =>
                      s.lane === lane ? (
                        <span
                          key={i}
                          ref={(el) => {
                            stationRefs.current[i] = el;
                          }}
                          className={`hb-station hb-station-${lane}${i < active ? ' is-done' : ''}${i === active ? ' is-active' : ''}`}
                        >
                          {i + 1}
                        </span>
                      ) : (
                        <span key={i} className="hb-gap" />
                      ),
                    )}
                  </div>
                </div>
              ))}

              <div className="hb-token" ref={tokenRef} />
            </div>

            <div className="hb-file">
              <div className="hb-file-head">
                <strong>User access export, finance system, Q3</strong>
                <span>
                  With {current.lane === 'agent' ? 'an AI agent' : 'a person'} now
                </span>
              </div>
              <ul>
                {steps.map((s, i) => (
                  <li key={s.field.label} className={i === active ? 'is-active' : ''}>
                    <span className="hb-f-label">{s.field.label}</span>
                    {i <= active ? (
                      <span className="hb-f-value">
                        <Node kind={s.field.by} />
                        {s.field.value}
                      </span>
                    ) : (
                      <span className="hb-f-empty">Not yet</span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="hb-note">{copy.exampleNote}</p>
            </div>
          </div>
        </div>

        <div className="cell cell-5 cell--flush">
          <ol className="hb-steps">
            {steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                className="hb-step"
                data-active={i === active}
              >
                <span className="hb-num" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <dl className="hb-who">
                    <dt>
                      <Node kind="agent" />
                      AI agent
                    </dt>
                    <dd>{s.agent}</dd>
                    <dt>
                      <Node kind="person" />
                      Person
                    </dt>
                    <dd>{s.person}</dd>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="row">
        <div className="cell cell-6">
          <h3 className="sub-title">{copy.whoTitle}</h3>
          <p>{copy.whoIntro}</p>
        </div>
        <div className="cell cell-6 cell--flush">
          <dl className="roles-table card">
            {copy.who.map((w) => (
              <div key={w.name}>
                <dt>{w.name}</dt>
                <dd>{w.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export default HowSection;

const css = `
.hb{
  --hb-brand:#0a4c41;
  --hb-dark:#0a4d42;
  --hb-tint:#dcefea;
  --hb-open:#8a5300;
  --hb-ink:var(--ink,#13201d);
  --hb-bg:var(--bg,#f6f8f7);
  --hb-line:var(--line,#c4d0cd);
  --hb-mute:var(--mute,#4f5f5b);
}
.hb .legend{list-style:none;padding:0;display:grid;gap:.4rem;font-size:.9rem;margin:.6rem 0 0}
.hb .legend li{display:flex;gap:.65rem;align-items:center}
.hb .node{flex:none;width:1rem;height:1rem;border-radius:50%;border:2px solid var(--hb-brand);display:inline-block}
.hb .node-agent{background:var(--hb-tint)}
.hb .node-person{background:var(--hb-brand) linear-gradient(45deg,transparent 42%,var(--hb-bg) 42% 58%,transparent 58%)}

.hb-stage{align-items:start}
.hb-view{position:sticky;top:0;height:100vh;justify-content:center}
.hb-board{display:grid;gap:1.1rem;width:100%}
.hb-caption{margin:0;font-weight:600}

.hb-lanes{position:relative;display:grid;gap:.75rem}
.hb-route{position:absolute;inset:0;pointer-events:none;overflow:visible}
.hb-route line{stroke:var(--hb-line);stroke-width:2;stroke-dasharray:4 5}
.hb-route line.is-done{stroke:var(--hb-brand);stroke-dasharray:none}
.hb-lane{border:1px solid var(--hb-line);padding:.5rem .75rem .75rem;background:color-mix(in srgb,var(--hb-tint) 35%,transparent)}
.hb-lane-person{background:transparent}
.hb-lane-name{display:flex;gap:.5rem;align-items:center;font-size:.85rem;color:var(--hb-mute);margin-bottom:.55rem}
.hb-slots{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));justify-items:center;align-items:center}
.hb-gap{width:.35rem;height:.35rem;border-radius:50%;background:var(--hb-line)}
.hb-station{position:relative;z-index:1;width:2rem;height:2rem;display:grid;place-items:center;border-radius:50%;
  font-weight:700;font-size:.85rem;border:2px solid var(--hb-brand);transition:background .3s,color .3s}
.hb-station-agent{background:var(--hb-bg);color:var(--hb-brand)}
.hb-station-person{background:var(--hb-brand);color:#fff}
.hb-station.is-done{background:var(--hb-dark);color:#fff;border-color:var(--hb-dark)}
.hb-station.is-active{background:var(--hb-ink);color:var(--hb-bg);border-color:var(--hb-ink)}
.hb-token{position:absolute;left:0;top:0;width:3rem;height:3rem;margin:-1.5rem 0 0 -1.5rem;border-radius:50%;
  border:3px solid var(--hb-ink);pointer-events:none;z-index:2;will-change:transform}

.hb-file{border:1px solid var(--hb-ink);padding:.9rem 1rem;background:var(--hb-bg)}
.hb-file-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.25rem 1rem;margin-bottom:.5rem}
.hb-file-head span{color:var(--hb-brand);font-weight:600}
.hb-file ul{list-style:none;margin:0;padding:0}
.hb-file li{display:grid;grid-template-columns:5rem minmax(0,1fr);gap:.75rem;padding:.35rem 0;border-top:1px solid var(--hb-line);font-size:.92rem}
.hb-file li.is-active{background:color-mix(in srgb,var(--hb-tint) 70%,transparent)}
.hb-f-label{color:var(--hb-mute)}
.hb-f-value{display:flex;gap:.5rem;align-items:center}
.hb-f-empty{color:var(--hb-mute);opacity:.6}
.hb-file li:last-child .hb-f-value{color:var(--hb-open);font-weight:600}
.hb-note{margin:.6rem 0 0;font-size:.8rem;color:var(--hb-mute)}

.hb-steps{list-style:none;margin:0;padding:0}
.hb-step{display:grid;grid-template-columns:2.5rem minmax(0,1fr);gap:1rem;align-items:start;min-height:70vh;
  padding:clamp(1rem,3vw,2.5rem);border-bottom:1px dotted var(--hb-line);opacity:.4;transition:opacity .3s;align-content:center}
.hb-step[data-active="true"]{opacity:1}
.hb-num{width:2.5rem;height:2.5rem;display:grid;place-items:center;background:var(--hb-tint);color:var(--hb-dark);font-weight:700}
.hb-step[data-active="true"] .hb-num{background:var(--hb-brand);color:#fff}
.hb-step h3{margin:0 0 .3rem}
.hb-step p{margin:0 0 .8rem}
.hb-who{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.4rem .9rem;margin:0;font-size:.93rem}
.hb-who dt{display:flex;gap:.45rem;align-items:center;font-weight:600;white-space:nowrap}
.hb-who dd{margin:0;color:var(--hb-mute)}

@media (max-width:800px){
  .hb-view{height:auto;padding-top:.75rem;padding-bottom:.75rem;z-index:2;background:var(--hb-bg)}
  .hb-board{gap:.6rem}
  .hb-lane{padding:.35rem .5rem .5rem}
  .hb-station{width:1.7rem;height:1.7rem;font-size:.78rem}
  .hb-token{width:2.5rem;height:2.5rem;margin:-1.25rem 0 0 -1.25rem}
  .hb-file li:nth-child(n){font-size:.82rem;padding:.2rem 0}
  .hb-step{min-height:55vh}
}
@media (prefers-reduced-motion:reduce){
  .hb-step{min-height:0;opacity:1;transition:none}
  .hb-station{transition:none}
}
`;
