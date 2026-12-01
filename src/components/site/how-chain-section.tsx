/**
 * HowChainSection.tsx
 * Standalone "A typical review cycle" section for Cyvorel.
 *
 * One long silver chain hangs across the scene, already attached. As you
 * scroll, the chain slides along its own curve and carries one paper at
 * a time to the centre: step 1, then step 2, up to step 6. Each paper is
 * a Word-style document with a #0a4c41 header and footer.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { c } from '../../i18n.ts';

gsap.registerPlugin(ScrollTrigger);

type Actor = 'agent' | 'person';

type Doc = {
  heading: string;
  meta: [string, string][];
  para: string;
  head: string[];
  rows: string[][];
  decision: string;
};

type Step = { title: string; body: string; lead: Actor; doc: Doc };

const copy = {
  intro:
    'Most programmes run through a cycle like this one. Not every programme needs an adviser, a board pack or an external auditor, and only the areas in scope take part.',
  legendLabel: 'How to read the picture',
  legendAgent: 'An AI agent helps. It never approves its own work.',
  legendPerson: 'A person decides and holds the accountable role.',
  example: 'Example data, built 1 December 2026',
  whoTitle: 'Who does what',
  whoIntro:
    'You can use Cyvorel on your own, bring your own adviser, or contract an adviser service where one is offered. The independent auditor is always separate.',
  who: [
    ['Cyvorel software and its AI agents', 'Organise records, gather and map evidence, draft reports and follow up on actions. They dont approve their own work.'],
    ['Your team', 'Confirms scope, authorises access, reviews evidence and approves outcomes. An internal reviewer isnt an external auditor.'],
    ['A vCISO or vDPO adviser', 'A virtual chief information security officer or data protection officer: a person, not software. They help plan and run agreed work.'],
    ['Independent auditors and certification bodies', 'Run their own engagements. Access a customer shares doesnt mean they accept the evidence.'],
  ] as [string, string][],
};

const REVIEW = 'Access review, finance system';

const steps: Step[] = [
  {
    title: 'Set the scope',
    body: 'Choose what the review covers and complete the required approvals.',
    lead: 'person',
    doc: {
      heading: 'Review scope',
      meta: [['Review', REVIEW], ['Period', 'Q3'], ['Prepared by', 'Security lead'], ['Status', 'Approved']],
      para: 'Covers who can sign in to the finance system and whether leavers lost access on time.',
      head: ['Approval', 'Who', 'State'],
      rows: [['Systems in scope', 'Security lead', 'Confirmed'], ['Export access', 'Security lead', 'Authorised']],
      decision: 'Scope approved by the security lead.',
    },
  },
  {
    title: 'Gather records',
    body: 'Add documents, supported exports or available system connections, each shown with its current status.',
    lead: 'agent',
    doc: {
      heading: 'Records gathered',
      meta: [['Review', REVIEW], ['Records', '4 listed'], ['Collected by', 'AI agent'], ['Uploaded by', 'Security lead']],
      para: 'Records collected and organised with source and date for traceability.',
      head: ['Record', 'Source', 'State'],
      rows: [['User access export', 'Upload, 12 Oct', 'Received'], ['Leavers list', 'Upload, 12 Oct', 'Received'], ['System connection', 'Not set up', 'Not available']],
      decision: 'Records ready for review.',
    },
  },
  {
    title: 'Review evidence',
    body: 'Check how the records support the requirements and record your assessment.',
    lead: 'person',
    doc: {
      heading: 'Evidence review',
      meta: [['Review', REVIEW], ['Requirements', '2'], ['Drafted by', 'AI agent'], ['Decided by', 'Security lead']],
      para: 'Agent drafted notes; reviewer read the records and recorded each assessment.',
      head: ['Requirement', 'Evidence', 'Assessment'],
      rows: [['Access removed on leave', 'Leavers list', 'Exception'], ['Quarterly access review', 'Export, Q3', 'Met']],
      decision: 'Enough, with one exception.',
    },
  },
  {
    title: 'Assign actions',
    body: 'Give confirmed gaps an owner and a due date.',
    lead: 'person',
    doc: {
      heading: 'Action record',
      meta: [['Review', REVIEW], ['Gap', '2 leavers, 6 days late'], ['Assigned by', 'Security lead'], ['Follow-up', 'AI agent']],
      para: 'Confirmed gap assigned an owner and due date; agent follows up if overdue.',
      head: ['Action', 'Owner and due', 'State'],
      rows: [['Check sign-in records', 'IT lead, 30 Nov', 'Open']],
      decision: 'Assigned to IT lead, due 30 Nov.',
    },
  },
  {
    title: 'Prepare the review',
    body: 'Bring evidence, open actions and decisions together for management or your auditor.',
    lead: 'agent',
    doc: {
      heading: 'Management pack',
      meta: [['Review', REVIEW], ['Type', 'Current view'], ['Assembled by', 'AI agent'], ['Checked by', 'Security lead']],
      para: 'Current view bringing scope, records, assessments, and open actions together.',
      head: ['Section', 'Contents', 'State'],
      rows: [['Scope & Records', 'Finance, 4 listed', 'Approved'], ['Assessment & Actions', '1 exception', 'Open']],
      decision: 'Checked by security lead before management.',
    },
  },
  {
    title: 'Check the result',
    body: 'Confirm whether the actions worked and record any further work.',
    lead: 'person',
    doc: {
      heading: 'Effectiveness check',
      meta: [['Review', REVIEW], ['Owner', 'IT lead'], ['Reminder by', 'AI agent'], ['Reviewer', 'Security lead']],
      para: 'Stays open until the owner confirms the fix worked.',
      head: ['Check', 'Due', 'State'],
      rows: [['Sign-ins during 6 days?', '30 Nov', 'Open'], ['New leaver process?', '31 Jan', 'Planned']],
      decision: 'Open until effectiveness check.',
    },
  },
];

/* ---------- geometry ---------- */

const mod = (a: number, n: number) => ((a % n) + n) % n;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function buildLayout(W: number, H: number) {
  const small = W < 560;
  const pitch = Math.max(20, Math.min(52, Math.min(W, H) * 0.065));
  const A = H * 0.045;
  const py = 2 * A + pitch * 0.6 + 6; // cable height at the centre
  const hook = pitch * 1.35;
  const avail = H - py - hook - 28;
  // Taller 3D paper file
  const pw0 = Math.min(W * (small ? 0.68 : 0.46), 400);
  const ph = Math.min(pw0 * 1.32, avail * 0.94);
  const pw = Math.min(pw0, ph / 1.2);
  const hx = W / 2 + pitch * 3;

  // a hanging-chain curve, lowest at the centre where the paper hangs
  const xs: number[] = [];
  const ys: number[] = [];
  const cum: number[] = [0];
  for (let x = -hx; x <= hx + 0.01; x += 2) {
    xs.push(W / 2 + x);
    ys.push(py - A * (1 - Math.cos((2 * Math.PI * x) / W)));
  }
  for (let i = 1; i < xs.length; i++) cum.push(cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
  const Lt = cum[cum.length - 1];
  let N = Math.floor(Lt / pitch);
  if (N % 2) N -= 1;
  const Wn = N * pitch;
  const D = 2 * pitch * Math.max(2, Math.round((0.9 * Wn) / (2 * pitch)));

  const at = (s: number) => {
    const a = Math.max(0, Math.min(Lt - 1e-6, Lt / 2 + s));
    let lo = 0;
    let hi = cum.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (cum[m] <= a) lo = m;
      else hi = m;
    }
    const f = (a - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo]);
    return {
      x: xs[lo] + (xs[hi] - xs[lo]) * f,
      y: ys[lo] + (ys[hi] - ys[lo]) * f,
      deg: (Math.atan2(ys[hi] - ys[lo], xs[hi] - xs[lo]) * 180) / Math.PI,
    };
  };
  return { W, H, small, pitch, w: pitch * 0.3, N, Wn, D, pw, ph, hook, at };
}

/* ---------- small pieces ---------- */

function Node({ kind }: { kind: Actor }) {
  return <span className={`node node-${kind}`} aria-hidden="true" />;
}

// Tube of Dither: cylindrical rope/tube with flowing dithered stipple
function FaceLink({ p, w }: { p: number; w: number; hlRef?: (el: SVGGElement | null) => void }) {
  const Lc = p * 1.25;
  return (
    <g>
      <line x1={-Lc / 2} y1={0} x2={Lc / 2} y2={0} stroke="#4e5860" strokeWidth={w * 0.95} strokeLinecap="round" />
      <line className="hc-rope-flow" x1={-Lc / 2} y1={-w * 0.16} x2={Lc / 2} y2={-w * 0.16} stroke="#dce4e8" strokeWidth={w * 0.36} strokeDasharray="2 3" />
      <line className="hc-rope-flow-rev" x1={-Lc / 2} y1={w * 0.18} x2={Lc / 2} y2={w * 0.18} stroke="#0a4c41" strokeWidth={w * 0.3} strokeDasharray="1.5 2.5" />
    </g>
  );
}

function EdgeLink({ p, w }: { p: number; w: number; hlRef?: (el: SVGGElement | null) => void }) {
  const L = p * 1.25;
  return (
    <g>
      <line x1={-L / 2} y1={0} x2={L / 2} y2={0} stroke="#78838c" strokeWidth={w * 0.85} strokeLinecap="round" />
      <line x1={-L / 2} y1={0} x2={L / 2} y2={0} stroke="#eef3f5" strokeWidth={w * 0.3} strokeDasharray="1 2" />
    </g>
  );
}

// File tag thread in theme color (#0a4c41) looping from the dither tube to the paper hole
function Hook({ p, w }: { p: number; w: number }) {
  const W = p * 1.1;
  const H = p * 2.3;
  const cx = W / 2;
  return (
    <svg className="hc-hook" width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ left: -W / 2, top: p * 0.45 - H / 2 }}>
      {/* Thread loop around the tube */}
      <ellipse cx={cx} cy={H * 0.18} rx={w * 0.32} ry={w * 0.42} fill="none" stroke="var(--hc-brand, #0a4c41)" strokeWidth={Math.max(2, w * 0.22)} />
      {/* Hanging file-tag thread down to the paper hole */}
      <path d={`M${cx - 1.5} ${H * 0.26} Q${cx - 3} ${H * 0.62} ${cx} ${H * 0.96}`} fill="none" stroke="var(--hc-brand, #0a4c41)" strokeWidth={Math.max(2, w * 0.22)} strokeLinecap="round" />
      <path d={`M${cx + 1.5} ${H * 0.26} Q${cx + 3} ${H * 0.62} ${cx} ${H * 0.96}`} fill="none" stroke="var(--hc-dark, #0a4d42)" strokeWidth={Math.max(1.5, w * 0.16)} strokeLinecap="round" />
    </svg>
  );
}

function Dither() {
  return (
    <svg className="hc-dither" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
      <defs>
        <radialGradient id="hc-dg" cx=".5" cy=".5" r=".78">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".55" stopColor="#ebebeb" />
          <stop offset="1" stopColor="#8c8c8c" />
        </radialGradient>
        <filter id="hc-dither" x="0" y="0" width="480" height="300" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="1" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="ng" />
          <feComposite in="SourceGraphic" in2="ng" operator="arithmetic" k1="0" k2="1" k3=".9" k4="-.45" result="mix" />
          <feComponentTransfer in="mix" result="bw">
            <feFuncR type="discrete" tableValues="0 1" />
            <feFuncG type="discrete" tableValues="0 1" />
            <feFuncB type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feColorMatrix in="bw" type="matrix" values="0.329 0 0 0 0.624  0.177 0 0 0 0.796  0.212 0 0 0 0.753  0 0 0 0 1" />
        </filter>
      </defs>
      <rect width="480" height="300" fill="url(#hc-dg)" filter="url(#hc-dither)" />
    </svg>
  );
}

function Paper({ doc, lead, i, fs }: { doc: Doc; lead: Actor; i: number; fs: number }) {
  return (
    <div className="hc-doc" style={{ fontSize: fs }}>
      <span className="hc-hole" aria-hidden="true" />
      <div className="hc-doc-head">
        <b>Cyvorel</b>
        <span>Review cycle record</span>
      </div>
      <div className="hc-doc-body">
        <span className={`hc-stamp hc-stamp-${lead}`}>
          <Node kind={lead} />
          {lead === 'agent' ? 'AI AGENT' : 'PERSON'}
        </span>
        <h4>{doc.heading}</h4>
        <dl className="hc-meta">
          {doc.meta.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="hc-para">{doc.para}</p>
        <table>
          <thead>
            <tr>{doc.head.map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {doc.rows.map((r, k) => (
              <tr key={k}>
                {r.map((col, m) => (
                  <td key={m} className={/^(Open|Exception|Not available|1 not available|1 exception)/.test(col) ? 'flag' : ''}>{col}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hc-decision">{doc.decision}</p>
      </div>
      <div className="hc-doc-foot">
        <span>{copy.example}</span>
        <span>Step {i + 1} of 6</span>
      </div>
    </div>
  );
}

/* ---------- section ---------- */

export function HowChainSection() {
  const [active, setActive] = useState(0);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const outerRefs = useRef<(SVGGElement | null)[]>([]);
  const hlRefs = useRef<(SVGGElement | null)[]>([]);
  const paperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prog = useRef({ t: 0 });
  const stRef = useRef<ScrollTrigger | null>(null);
  const reduceRef = useRef(false);

  useLayoutEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    reduceRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setDims((d) => (Math.abs(d.w - r.width) < 2 && Math.abs(d.h - r.height) < 2 ? d : { w: r.width, h: r.height }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const lay = useMemo(() => (dims.w > 50 && dims.h > 50 ? buildLayout(dims.w, dims.h) : null), [dims]);

  // Draw one frame for progress t (0 to 1). Writes straight to the DOM.
  const render = useMemo(
    () => (t: number) => {
      if (!lay) return;
      const o = lay.pitch + t * 5 * lay.D;
      const ho = lay.w * 0.16;
      for (let j = 0; j < lay.N; j++) {
        const s = mod(j * lay.pitch - o + lay.Wn / 2, lay.Wn) - lay.Wn / 2;
        const q = lay.at(s);
        outerRefs.current[j]?.setAttribute('transform', `translate(${q.x.toFixed(2)} ${q.y.toFixed(2)}) rotate(${q.deg.toFixed(2)})`);
        const r = (-q.deg * Math.PI) / 180;
        const lx = -ho * Math.cos(r) + ho * Math.sin(r);
        const ly = -ho * Math.sin(r) - ho * Math.cos(r);
        hlRefs.current[j]?.setAttribute('transform', `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`);
      }
      for (let i = 0; i < 6; i++) {
        const el = paperRefs.current[i];
        if (!el) continue;
        const s = lay.pitch + i * lay.D - o;
        const q = lay.at(Math.max(-lay.Wn / 2 + 1, Math.min(lay.Wn / 2 - 1, s)));
        const op = 1 - smooth(0.2 * lay.D, 0.38 * lay.D, Math.abs(s));
        const ry = -Math.max(-1, Math.min(1, s / (0.3 * lay.D))) * 38;
        el.style.opacity = op.toFixed(3);
        el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
        el.style.transform = `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0) rotateZ(${(q.deg * 0.6).toFixed(2)}deg) rotateY(${ry.toFixed(1)}deg)`;
      }
    },
    [lay],
  );

  useLayoutEffect(() => {
    render(prog.current.t);
  }, [render]);

  // Reduced motion: show the chosen step without sliding.
  useEffect(() => {
    if (reduceRef.current) {
      prog.current.t = active / 5;
      render(active / 5);
    }
  }, [active, render]);

  useEffect(() => {
    if (!lay || !stageRef.current || reduceRef.current) return;
    const ctx = gsap.context(() => {
      stRef.current = ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top top',
        end: '+=600%',
        pin: true,
        anticipatePin: 1,
        snap: { snapTo: 1 / 5, duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power1.inOut' },
        onUpdate: (self) => {
          gsap.to(prog.current, {
            t: self.progress,
            duration: 0.5,
            ease: 'power2.out',
            overwrite: true,
            onUpdate: () => {
              render(prog.current.t);
              setActive(Math.round(prog.current.t * 5));
            },
          });
        },
      });
    }, stageRef);
    return () => {
      stRef.current = null;
      ctx.revert();
    };
  }, [lay, render]);

  const go = (i: number) => {
    const st = stRef.current;
    if (st) window.scrollTo({ top: st.start + ((st.end - st.start) * i) / 5, behavior: 'smooth' });
    else setActive(i);
  };

  const fs = lay ? Math.max(12, lay.pw * 0.042) : 14;

  return (
    <section id="how" className="hc" aria-labelledby="how-title" data-scene="how">
      <style>{css}</style>

      <header className="hc-head row-blur">
        <h2 id="how-title">{c.how.title}</h2>
        <div>
          <p>{copy.intro}</p>
          <ul className="hc-legend" aria-label={copy.legendLabel}>
            <li><Node kind="agent" />{copy.legendAgent}</li>
            <li><Node kind="person" />{copy.legendPerson}</li>
          </ul>
        </div>
      </header>

      <div className="hc-stage" ref={stageRef}>
        <div className="hc-text">
          <ol className="hc-steps">
            {steps.map((s, i) => (
              <li key={s.title} className={`hc-step${i === active ? ' is-active' : ''}`}>
                <span className="hc-num" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3>
                    <button type="button" onClick={() => go(i)} aria-current={i === active ? 'step' : undefined}>{s.title}</button>
                  </h3>
                  <div className="hc-more">
                    <div>
                      <p>{s.body}</p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="hc-scene" ref={sceneRef} aria-hidden="true">
          <Dither />
          {lay && (
            <>
              <svg className="hc-chain" width={lay.W} height={lay.H} viewBox={`0 0 ${lay.W} ${lay.H}`}>
                <g>
                  {Array.from({ length: lay.N }, (_, j) =>
                    j % 2 === 0 ? (
                      <g key={j} ref={(el) => { outerRefs.current[j] = el; }}>
                        <FaceLink p={lay.pitch} w={lay.w} hlRef={(el) => { hlRefs.current[j] = el; }} />
                      </g>
                    ) : null,
                  )}
                </g>
                <g>
                  {Array.from({ length: lay.N }, (_, j) =>
                    j % 2 === 1 ? (
                      <g key={j} ref={(el) => { outerRefs.current[j] = el; }}>
                        <EdgeLink p={lay.pitch} w={lay.w} hlRef={(el) => { hlRefs.current[j] = el; }} />
                      </g>
                    ) : null,
                  )}
                </g>
              </svg>

              <div className="hc-papers">
                {steps.map((s, i) => (
                  <div key={s.title} className="hc-pw" ref={(el) => { paperRefs.current[i] = el; }} style={{ opacity: 0, visibility: 'hidden' }}>
                    <div className="hc-doc-wrap" style={{ left: -lay.pw / 2, top: lay.hook, width: lay.pw, height: lay.ph }}>
                      <Paper doc={s.doc} lead={s.lead} i={i} fs={fs} />
                    </div>
                    <Hook p={lay.pitch} w={lay.w} />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="hc-who row-blur">
        <div>
          <h3>{copy.whoTitle}</h3>
          <p>{copy.whoIntro}</p>
        </div>
        <dl>
          {copy.who.map(([n, t]) => (
            <div key={n}>
              <dt>{n}</dt>
              <dd>{t}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default HowChainSection;

const css = `
.hc{
  --hc-brand:#0a4c41;--hc-dark:#0a4d42;--hc-tint:#dcefea;--hc-ink:#13201d;
  --hc-bg:#f6f8f7;--hc-line:#c4d0cd;--hc-mute:#4f5f5b;--hc-open:#8a5300;
  background:var(--hc-bg);color:var(--hc-ink);
  font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;
}
.hc h2{font-size:clamp(2rem,4.5vw,3.2rem);line-height:1.08;margin:0;letter-spacing:-.02em}
.hc h3{margin:0 0 .3rem;font-size:1.15rem}
.hc p{margin:.2rem 0 .8rem;max-width:62ch}
.hc .node{flex:none;width:1rem;height:1rem;border-radius:50%;border:2px solid var(--hc-brand);display:inline-block}
.hc .node-agent{background:var(--hc-tint)}
.hc .node-person{background:var(--hc-brand) linear-gradient(45deg,transparent 42%,var(--hc-bg) 42% 58%,transparent 58%)}

.hc-head{display:grid;grid-template-columns:1fr 1fr;gap:1rem 2rem;padding:clamp(1.25rem,4vw,3rem);border-bottom:1px dotted var(--hc-line)}
.hc-legend{list-style:none;padding:0;margin:.6rem 0 0;display:grid;gap:.4rem;font-size:.9rem}
.hc-legend li{display:flex;gap:.65rem;align-items:center}

.hc-stage{position:relative;height:100vh;height:100svh;display:grid;grid-template-columns:minmax(17rem,32%) minmax(0,1fr);border-bottom:1px dotted var(--hc-line);background:var(--hc-bg)}
.hc-text{padding:clamp(1rem,3vw,2rem);display:flex;align-items:center;border-right:1px dotted var(--hc-line);position:relative;z-index:3;background:var(--hc-bg)}
.hc-steps{list-style:none;margin:0;padding:0;display:grid;gap:.9rem;width:100%}
.hc-step{display:grid;grid-template-columns:2.6rem minmax(0,1fr);gap:.8rem;opacity:.55;padding:.55rem .75rem;transition:opacity .3s,background-color .3s,color .3s}
.hc-step.is-active{opacity:1;background:var(--hc-brand);color:#ffffff}
.hc-rope-flow{animation:hc-flow 1.4s linear infinite}
.hc-rope-flow-rev{animation:hc-flow 1.8s linear infinite reverse}
@keyframes hc-flow{to{stroke-dashoffset:-10}}
.hc-num{width:2.6rem;height:2.6rem;display:grid;place-items:center;background:transparent;color:var(--hc-dark);font-size:1.5rem;font-weight:700;line-height:1}
.hc-step.is-active .hc-num{background:transparent;color:#ffffff}
.hc-step h3{margin:.25rem 0 0}
.hc-step h3 button{all:unset;cursor:pointer;font-weight:700}
.hc-step h3 button:focus-visible{outline:3px solid var(--hc-brand);outline-offset:3px}
.hc-more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s}
.hc-more>div{overflow:hidden;min-height:0}
.hc-step.is-active .hc-more{grid-template-rows:1fr}
.hc-more p{margin:.4rem 0 .6rem}
.hc-more dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.35rem .8rem;margin:0 0 .3rem;font-size:.9rem}
.hc-more dt{display:flex;gap:.45rem;align-items:center;font-weight:600;white-space:nowrap}
.hc-more dd{margin:0;color:var(--hc-mute)}

.hc-scene{position:relative;min-width:0;overflow:hidden}
.hc-dither{position:absolute;inset:0;width:100%;height:100%;display:block}
.hc-chain{position:absolute;left:0;top:0;pointer-events:none;overflow:visible;filter:drop-shadow(0 .3rem .3rem rgba(5,30,26,.28))}
.hc-papers{position:absolute;inset:0;z-index:2;perspective:1400px;perspective-origin:50% 35%;pointer-events:none}
.hc-pw{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d;will-change:transform,opacity}
.hc-hook{position:absolute;overflow:visible;z-index:2;filter:drop-shadow(0 .2rem .2rem rgba(5,30,26,.3))}
.hc-doc-wrap{position:absolute}
.hc-doc{position:absolute;inset:0;background:#fff;color:#1b2724;display:flex;flex-direction:column;overflow:hidden;
  font-family:Calibri,Carlito,"Segoe UI",system-ui,sans-serif;line-height:1.35;
  filter:drop-shadow(.12em .12em 0 #cfd7d5) drop-shadow(.26em .28em 0 #b7c2bf) drop-shadow(0 .9em 1em rgba(5,30,26,.3))}
.hc-doc-head,.hc-doc-foot{flex:none;background:#0a4c41;color:#fff;display:flex;justify-content:space-between;align-items:center;padding:0 1.3em;font-size:.78em}
.hc-hole{position:absolute;top:.45em;left:50%;width:.75em;height:.75em;margin-left:-.375em;border-radius:50%;background:var(--hc-bg);border:.16em solid #dcefea;box-shadow:inset 0 .1em .18em rgba(0,0,0,.45);z-index:3}
.hc-doc-head{height:2.6em}
.hc-doc-head b{font-size:1.15em;letter-spacing:.01em}
.hc-doc-foot{height:2.3em;font-size:.72em}
.hc-doc-body{position:relative;flex:1;min-height:0;padding:1.1em 1.4em .8em;overflow:hidden}
.hc-stamp{position:absolute;top:.8em;right:1em;display:inline-flex;align-items:center;gap:.35em;padding:.2em .55em;font-size:.72em;font-weight:700;letter-spacing:.06em;border:1.5px solid #0a4c41;color:#0a4c41;background:rgba(220,239,234,.75);transform:rotate(-4deg);pointer-events:none}
.hc-stamp-person{border-color:#0a4d42;color:#0a4d42;background:rgba(255,255,255,.9)}
.hc-doc h4{margin:0 0 .5em;font-size:1.5em;line-height:1.15;color:#0a4c41;font-weight:700}
.hc-meta{display:grid;grid-template-columns:1fr 1fr;gap:.15em 1.2em;margin:0 0 .8em;padding-bottom:.7em;border-bottom:1px solid #cfdad7;font-size:.78em}
.hc-meta div{display:flex;gap:.5em}
.hc-meta dt{color:#5a6b67;flex:none}
.hc-meta dt::after{content:":"}
.hc-meta dd{margin:0;font-weight:600}
.hc-doc .hc-para{margin:0 0 .8em;font-size:.86em;max-width:none}
.hc-doc table{width:100%;border-collapse:collapse;font-size:.78em;margin-bottom:.9em}
.hc-doc th{background:#dcefea;color:#0a4d42;text-align:left;font-weight:700;padding:.4em .55em;border:1px solid #b8d4cd}
.hc-doc td{padding:.4em .55em;border:1px solid #d3ddda;vertical-align:top}
.hc-doc td.flag{color:#8a5300;font-weight:700}
.hc-doc .hc-decision{margin:0;padding:.55em .8em;border-left:.3em solid #0a4c41;background:#eef6f4;font-size:.82em;font-weight:600;max-width:none}

@media (max-width:800px){
  .hc-head,.hc-who{grid-template-columns:1fr}
  .hc-stage{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}
  .hc-scene{order:-1}
  .hc-text{border-right:0;border-top:1px dotted var(--hc-line);padding:.75rem 1rem}
  .hc-step:not(.is-active){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .hc-more{grid-template-rows:1fr}
  .hc-more dl{font-size:.82rem}
  .hc-more p{font-size:.9rem;margin:.2rem 0 .4rem}
  .hc-doc .hc-para{display:none}
}

.hc-who{display:grid;grid-template-columns:1fr 1fr;gap:1rem 2rem;padding:clamp(1.25rem,4vw,3rem)}
.hc-who h3{font-size:clamp(1.4rem,2.2vw,1.85rem);line-height:1.15;letter-spacing:-.02em;margin-bottom:.6rem}
.hc-who dl{margin:0}
.hc-who dl>div{padding:1.1rem 0;border-top:1px solid var(--hc-line)}
.hc-who dl>div:first-child{border-top:0;padding-top:0}
.hc-who dt{font-weight:700}
.hc-who dd{margin:.2rem 0 0;color:var(--hc-mute)}

@media (prefers-reduced-motion:reduce){
  .hc-stage{height:auto;min-height:90vh}
  .hc-step{opacity:1}
  .hc-more{grid-template-rows:1fr;transition:none}
  .hc-step:not(.is-active){position:static;width:auto;height:auto;clip:auto;white-space:normal}
  .hc-scene{min-height:80vh}
}

:root[data-theme='dark'] .hc{
  --hc-brand:var(--brand,#4fc3ad);
  --hc-dark:var(--brand-dark,#86dccb);
  --hc-tint:var(--brand-tint,#12312b);
  --hc-ink:var(--ink,#eef1f4);
  --hc-bg:var(--bg,#0f1216);
  --hc-line:var(--line,#2a3139);
  --hc-mute:var(--text-2,#adb6c1);
  --hc-open:var(--warn,#e8b75c);
}
:root[data-theme='dark'] .hc-doc{
  background:#171b21;
  color:#eef1f4;
  filter:drop-shadow(.12em .12em 0 #0a0d10) drop-shadow(.26em .28em 0 #050709) drop-shadow(0 .9em 1em rgba(0,0,0,.6));
}
:root[data-theme='dark'] .hc-doc h4{color:#4fc3ad}
:root[data-theme='dark'] .hc-meta{border-bottom-color:#2a3139}
:root[data-theme='dark'] .hc-meta dt{color:#adb6c1}
:root[data-theme='dark'] .hc-doc th{background:#12312b;color:#86dccb;border-color:#2a3139}
:root[data-theme='dark'] .hc-doc td{border-color:#2a3139}
:root[data-theme='dark'] .hc-doc td.flag{color:#e8b75c}
:root[data-theme='dark'] .hc-doc .hc-decision{background:#12312b;border-left-color:#4fc3ad}
:root[data-theme='dark'] .hc-dither{filter:invert(0.9) hue-rotate(180deg) brightness(0.65);opacity:0.45}
:root[data-theme='dark'] .hc-stamp-person{background:rgba(23,27,33,.9);color:#86dccb;border-color:#4fc3ad}
:root[data-theme='dark'] .hc-stamp-agent{background:rgba(18,49,43,.85);color:#86dccb;border-color:#4fc3ad}
`;
