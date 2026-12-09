// The sections below the story on the home page.
import {
  ArrowUpRight,
  Bot,
  Compass,
  FileOutput,
  FileUp,
  Plug,
  ShieldCheck,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { AS_OF, statuses, type StatusKey } from '../../data/status.ts';
import { c, locale } from '../../i18n.ts';
import { areaIcons } from './area-icons.ts';
import { Reveal } from './reveal.tsx';
import { RoleChip, StatusChip, Time } from './parts.tsx';
import { SmartLink } from './smart-link.tsx';

const sourceNodes: { id: StatusKey; icon: typeof FileUp }[] = [
  { id: 'documentUpload', icon: FileUp },
  { id: 'supportedExports', icon: FileOutput },
  { id: 'systemConnections', icon: Plug },
];

const whoIcons = [Bot, UserCheck, Compass, Wrench, ShieldCheck] as const;

const resourcePaths = ['/integrations/', '/advice/', '/about/', '/security/', '/privacy/'] as const;

const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fit = (v: number, fromMin: number, fromMax: number, toMin: number, toMax: number) => {
  const t = fromMax === fromMin ? 0 : clamp((v - fromMin) / (fromMax - fromMin), 0, 1);
  return mix(toMin, toMax, t);
};

function getScrollMetrics(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  return {
    showScreenOffset: -(rect.top - vh) / vh,
    heightRatio: rect.height / vh,
  };
}

/**
 * Renders text as character tokens (word tokens in RTL Urdu to preserve ligatures)
 * so scroll listeners can scrub individual characters smoothly without DOM re-writes.
 */
function SplitRevealText({
  text,
  highlight,
  group,
}: {
  text: string;
  highlight?: string;
  group: string;
}) {
  const idx = highlight ? text.indexOf(highlight) : -1;
  const segments =
    idx >= 0 && highlight
      ? [
          { str: text.slice(0, idx), isHi: false },
          { str: highlight, isHi: true },
          { str: text.slice(idx + highlight.length), isHi: false },
        ]
      : [{ str: text, isHi: false }];

  const rtl = locale === 'ur';
  let keyCounter = 0;

  const renderWords = (raw: string) =>
    raw.split(/(\s+)/).map((token) => {
      const k = keyCounter++;
      if (!token) return null;
      if (/^\s+$/.test(token)) return <Fragment key={k}> </Fragment>;
      if (rtl) {
        return (
          <span key={k} className="char-reveal" data-reveal={group}>
            {token}
          </span>
        );
      }
      return (
        <span key={k} className="who-word">
          {[...token].map((ch, j) => (
            <span key={j} className="char-reveal" data-reveal={group}>
              {ch}
            </span>
          ))}
        </span>
      );
    });

  return (
    <span aria-hidden="true">
      {segments.map((seg, i) =>
        seg.isHi ? (
          <span key={i} className="who-highlight">
            {renderWords(seg.str)}
          </span>
        ) : (
          <Fragment key={i}>{renderWords(seg.str)}</Fragment>
        ),
      )}
    </span>
  );
}

/**
 * Editorial, scroll-driven "Who does what" section inspired by Oryzo's Testimonies:
 * 1) 100svh Hero Stage with centered Cyvorel logo (clip-path wipe + rise + mouse 3D tilt)
 *    and character-revealed display headline + subcopy
 * 2) 5-row dashed Editorial Role Matrix scrubbing quote chars & 4:3 visual icon badges
 */
function WhoEditorial() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const titleChars = Array.from(section.querySelectorAll<HTMLElement>('[data-reveal="hero-title"]'));
    const descChars = Array.from(section.querySelectorAll<HTMLElement>('[data-reveal="hero-desc"]'));
    const dashLines = Array.from(section.querySelectorAll<HTMLElement>('.o-dashline'));
    const itemEls = Array.from(section.querySelectorAll<HTMLElement>('.who-table-item'));
    const items = itemEls.map((el, i) => ({
      el,
      meta: el.querySelector<HTMLElement>('.who-table-meta'),
      role: el.querySelector<HTMLElement>('.who-table-item-content-role'),
      visual: el.querySelector<HTMLElement>('.who-table-item-visual'),
      quoteChars: Array.from(el.querySelectorAll<HTMLElement>('[data-reveal^="row-"]')),
      prevDash: dashLines[i],
      nextDash: dashLines[i + 1],
    }));

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
      titleChars.forEach((ch) => (ch.style.opacity = '1'));
      descChars.forEach((ch) => (ch.style.opacity = '1'));
      items.forEach((item) => {
        item.quoteChars.forEach((ch) => (ch.style.opacity = '1'));
        if (item.meta) item.meta.style.opacity = '1';
        if (item.role) item.role.style.opacity = '1';
        if (item.visual) {
          item.visual.style.opacity = '1';
          item.visual.style.transform = 'none';
        }
        item.el.style.opacity = '1';
      });
      dashLines.forEach((line) => (line.style.opacity = '0.5'));
      return;
    }

    let rafId = 0;
    const isRtl = document.documentElement.dir === 'rtl';

    const render = () => {
      rafId = 0;
      const isMobile = window.innerWidth <= 767.98;
      const { showScreenOffset: r } = getScrollMetrics(section);

      // 1. Hero title & description character reveal
      const titleShow = fit(r, 0.18, 0.72, 0, 1);
      titleChars.forEach((ch, i) => {
        const ratio = titleChars.length > 1 ? i / (titleChars.length - 1) : 0;
        ch.style.opacity = String(fit(titleShow, ratio * 0.5, ratio * 0.5 + 0.5, 0, 1));
      });
      const descShow = fit(r, 0.4, 0.9, 0, 1);
      descChars.forEach((ch, i) => {
        const ratio = descChars.length > 1 ? i / (descChars.length - 1) : 0;
        ch.style.opacity = String(fit(descShow, ratio * 0.5, ratio * 0.5 + 0.5, 0, 1));
      });

      // 2. Per-role row reveal & scroll-past dim
      items.forEach((item) => {
        const m = getScrollMetrics(item.el);
        const centerOffset = m.showScreenOffset - m.heightRatio / 2;
        const show = fit(centerOffset, 0.1, 0.44, 0, 1);
        item.quoteChars.forEach((ch, i) => {
          const ratio = item.quoteChars.length > 1 ? i / (item.quoteChars.length - 1) : 0;
          ch.style.opacity = String(fit(show, ratio * 0.5, 0.5 + ratio * 0.5, 0.2, 1));
        });
        const metaOpacity = fit(show, 0, 1, 0.2, 1);
        const fadeOut = fit(centerOffset, 0.65, 0.95, 1, 0.2);
        if (item.meta) item.meta.style.opacity = String(metaOpacity);
        if (item.role) item.role.style.opacity = String(metaOpacity);
        if (item.visual) {
          item.visual.style.opacity = String(metaOpacity);
          item.visual.style.transformOrigin = isMobile ? '50% 50%' : isRtl ? '0 0' : '100% 0';
          item.visual.style.transform = isMobile
            ? 'scale(1)'
            : `scale(${fit(show, 0, 1, 0.8, 1)})`;
        }
        if (item.prevDash && centerOffset > 0.5) {
          item.prevDash.style.opacity = String(fadeOut * 0.5);
        } else if (item.prevDash) {
          item.prevDash.style.opacity = String(metaOpacity * 0.5);
        }
        if (item.nextDash) item.nextDash.style.opacity = String(metaOpacity * 0.5);
        item.el.style.opacity = String(fadeOut);
      });
    };

    const scheduleRender = () => {
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    window.addEventListener('scroll', scheduleRender, { passive: true });
    window.addEventListener('resize', scheduleRender, { passive: true });
    render();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleRender);
      window.removeEventListener('resize', scheduleRender);
    };
  }, []);

  return (
    <section
      id="who"
      ref={sectionRef}
      className="who-section"
      aria-labelledby="who-hero-title"
    >
      <div className="who-inner">
        {/* 100svh Editorial Hero Stage with Centered Cyvorel Logo */}
        <div id="who-hero">
          <h2 id="who-hero-title" aria-label={c.how.whoTitle}>
            <SplitRevealText text={c.how.whoTitle} group="hero-title" />
          </h2>

          <div id="who-hero-logo-wrap" aria-hidden="true">
            <div id="who-hero-logo" data-orb="who" data-orb-interactive />
          </div>

          <p id="who-hero-desc" className="who-body1" aria-label={c.hero.terms}>
            <SplitRevealText text={c.hero.terms} group="hero-desc" />
          </p>
        </div>

        {/* 5-Row Editorial Role Matrix Table */}
        <div id="who-table">
          <div id="who-table-header" className="who-sub2">
            <div id="who-table-header-title">{c.how.whoHeader.left}</div>
            <div id="who-table-header-center">
              <div>{c.how.whoHeader.center}</div>
              <div>{c.how.whoHeader.count}</div>
            </div>
            <div id="who-table-header-right">{c.how.whoHeader.right}</div>
          </div>

          <div className="o-dashline" />

          <div id="who-table-list">
            {c.how.who.map((entry, i) => {
              const Icon = whoIcons[i] ?? ShieldCheck;
              const isAgent = i === 0;
              const isOwner = i === 1;
              const badgeClass = isAgent
                ? 'who-icon-badge is-dashed'
                : isOwner
                  ? 'who-icon-badge is-filled'
                  : 'who-icon-badge';

              return (
                <Fragment key={entry.name}>
                  <div className="who-table-item">
                    <div className="who-table-item-content">
                      <div className="who-table-meta who-sub2">
                        <span>
                          [ {String(i + 1).padStart(2, '0')} / {String(c.how.who.length).padStart(2, '0')} ]
                        </span>
                        {'status' in entry && entry.status ? (
                          <StatusChip id={entry.status} withName={false} />
                        ) : (
                          <span className={isOwner ? 'who-table-meta-tag is-accent' : 'who-table-meta-tag'}>
                            {entry.tag}
                          </span>
                        )}
                      </div>

                      <p className="who-table-item-content-title who-quote" aria-label={entry.text}>
                        <SplitRevealText
                          text={entry.text}
                          highlight={entry.highlight}
                          group={`row-${i}`}
                        />
                      </p>

                      <div className="who-table-item-content-role who-sub2">
                        <div className="who-table-item-content-role-name">{entry.name}</div>
                        <div className="who-table-item-content-role-desc">{entry.desc}</div>
                      </div>
                    </div>

                    <div
                      className={
                        isOwner ? 'who-table-item-visual is-owner' : 'who-table-item-visual'
                      }
                      aria-hidden="true"
                    >
                      {/* Mobile collapsed icon */}
                      <div className={badgeClass}>
                        <Icon strokeWidth={1.65} />
                      </div>

                      {/* Desktop 4:3 role-in-flow schematic */}
                      <div className="who-flow-diag" data-role-idx={i}>
                        {i === 0 ? (
                          <div className="who-diag-track">
                            <span className="who-diag-node is-dashed">
                              <FileOutput size={16} />
                            </span>
                            <span className="who-diag-wire is-dashed" />
                            <span className="who-diag-node is-dashed is-mid">
                              <Bot size={18} />
                            </span>
                            <span className="who-diag-wire is-dashed" />
                            <span className="who-diag-node is-gate">
                              <UserCheck size={16} />
                            </span>
                          </div>
                        ) : null}
                        {i === 1 ? (
                          <div className="who-diag-owner">
                            <div className="who-diag-owner-top">
                              <span className="who-diag-node is-light">
                                <UserCheck size={18} />
                              </span>
                              <span className="who-diag-stamp">
                                <ShieldCheck size={15} />
                              </span>
                            </div>
                            <div className="who-diag-bars">
                              <span />
                              <span />
                            </div>
                          </div>
                        ) : null}
                        {i === 2 ? (
                          <div className="who-diag-track">
                            <span className="who-diag-node is-solid">
                              <UserCheck size={16} />
                            </span>
                            <span className="who-diag-wire is-dashed" />
                            <span className="who-diag-node is-ring is-mid">
                              <Compass size={18} />
                            </span>
                            <span className="who-diag-wire is-dashed" />
                            <span className="who-diag-doc">
                              <span />
                              <span />
                            </span>
                          </div>
                        ) : null}
                        {i === 3 ? (
                          <div className="who-diag-track">
                            <span className="who-diag-node is-solid">
                              <UserCheck size={16} />
                            </span>
                            <span className="who-diag-wire is-dashed" />
                            <span className="who-diag-divider" />
                            <span className="who-diag-wire is-dashed" />
                            <span className="who-diag-node is-dashed is-mid">
                              <Wrench size={18} />
                            </span>
                          </div>
                        ) : null}
                        {i === 4 ? (
                          <div className="who-diag-track">
                            <span className="who-diag-doc">
                              <span />
                              <span />
                            </span>
                            <span className="who-diag-wire" />
                            <span className="who-diag-wall" />
                            <span className="who-diag-wire" />
                            <span className="who-diag-node is-ring is-mid">
                              <ShieldCheck size={18} />
                            </span>
                          </div>
                        ) : null}
                        <span className="who-diag-caption">{entry.desc}</span>
                      </div>
                    </div>
                  </div>
                  <div className="o-dashline" />
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Visual home sections styled in Cyvorel's own editorial & schematic grammar:
 * orbital ring + vertical .pg-line slips (#how-it-works), open animated .pg-flow
 * (#integrations), scroll-driven Oryzo-inspired editorial hero + role matrix (#who),
 * and overlapping .pg-fan paper files (#resources).
 */
export function StorylineSections() {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedArea, setSelectedArea] = useState(0);

  const steps = c.how.steps;
  const step = steps[activeStep] ?? steps[0];
  const area = c.solutions.items[selectedArea] ?? c.solutions.items[0];
  const record = c.exampleRecords.find((item) => item.key === area.key) ?? c.exampleRecords[0];

  const integrationsPage = c.pages['/integrations/'];
  const resourcesPage = c.pages['/resources/'];
  const gateText = integrationsPage.sections[0]?.paragraphs?.[0] ?? '';

  return (
    <div className="storyline" data-snap>
      {/* 1. How it works: Cyvorel orbital cycle ring + 5-area sample pipeline */}
      <section id="how-it-works" className="storyline-band" aria-labelledby="how-it-works-title">
        <div className="wrap">
          <Reveal className="people-head">
            <h2 id="how-it-works-title">{c.how.title}</h2>
            <div className="people-aside">
              <p>{c.how.intro}</p>
              <SmartLink href="/how-it-works/" className="story-more">
                {c.example.details}
              </SmartLink>
            </div>
          </Reveal>

          <div className="hl-how-grid">
            {/* Left: Cyvorel orbital ring matching /how-it-works/ */}
            <div className="hl-dial-panel">
              <div className="hl-ring" aria-label={c.how.title}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="42" />
                  <circle
                    className="hl-ring-drawn"
                    cx="50"
                    cy="50"
                    r="42"
                    pathLength={steps.length}
                    style={{ strokeDasharray: `${activeStep + 1} ${steps.length}` }}
                  />
                </svg>

                <div className="hl-ring-center" aria-live="polite">
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  <div className="hl-ring-chips">
                    {step.roles.map((role) => (
                      <RoleChip key={role} role={role} />
                    ))}
                  </div>
                  {step.statuses.length ? (
                    <div className="hl-ring-chips">
                      {step.statuses.map((id) => (
                        <StatusChip key={id} id={id} withName={false} showDate={false} />
                      ))}
                    </div>
                  ) : null}
                </div>

                <ol>
                  {steps.map((s, i) => {
                    const angle = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
                    const isOn = i === activeStep;
                    return (
                      <li
                        key={s.title}
                        style={{
                          left: `${(50 + Math.cos(angle) * 42).toFixed(2)}%`,
                          top: `${(50 + Math.sin(angle) * 42).toFixed(2)}%`,
                        }}
                      >
                        <button
                          type="button"
                          className={isOn ? 'is-on' : i < activeStep ? 'is-done' : undefined}
                          aria-pressed={isOn}
                          aria-label={`${i + 1} ${s.title}`}
                          onClick={() => setActiveStep(i)}
                          onMouseEnter={() => setActiveStep(i)}
                        >
                          {i + 1}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Right: 5-area selector pills + vertical .pg-line track with elevated .pg-slip slips */}
            <div className="hl-dossier">
              <div className="storyline-tabs" role="tablist" aria-label={c.ui.areas}>
                {c.solutions.items.map((item, i) => {
                  const Icon = areaIcons[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={selectedArea === i}
                      className={selectedArea === i ? 'storyline-tab is-active' : 'storyline-tab'}
                      onClick={() => setSelectedArea(i)}
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span>{item.title.split(/[,،]/)[0]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hl-slip-head" role="tabpanel">
                <div className="pg-stage">
                  <span className="pg-tag">{c.ui.sample}</span>
                  <span>
                    {c.ui.asOf} <Time iso={AS_OF} />
                  </span>
                </div>
                <h3>{record.heading}</h3>
                <p>{area.example}</p>

                <ol className="pg-line hl-line">
                  {record.steps.map((item, i) => {
                    const stage = c.example.stages[i];
                    const isAgent = stage.role === 'agent';
                    return (
                      <li key={stage.name}>
                        <span className={isAgent ? 'pg-node is-agent' : 'pg-node'} aria-hidden="true">
                          {isAgent ? <Bot size={18} /> : <UserCheck size={18} />}
                        </span>
                        <div className="pg-slip hl-slip">
                          <div className="pg-stage">
                            <span>{stage.name}</span>
                            <RoleChip role={stage.role} />
                          </div>
                          <h4>{item.title}</h4>
                          {item.date || item.owner || item.due ? (
                            <dl>
                              {item.date ? (
                                <div>
                                  <dt>{c.example.dateLabel}</dt>
                                  <dd>
                                    <Time iso={item.date} />
                                  </dd>
                                </div>
                              ) : null}
                              {item.owner ? (
                                <div>
                                  <dt>{c.example.ownerLabel}</dt>
                                  <dd>{item.owner}</dd>
                                </div>
                              ) : null}
                              {item.due ? (
                                <div>
                                  <dt>{c.example.dueLabel}</dt>
                                  <dd>
                                    <Time iso={item.due} />
                                  </dd>
                                </div>
                              ) : null}
                            </dl>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <div className="hl-doc-foot">
                  <div className="hl-open-list">
                    <span className="hl-open-label">{c.example.openTitle}</span>
                    {record.open.map((entry) => (
                      <span key={entry} className="hl-open-item">
                        {entry}
                      </span>
                    ))}
                  </div>
                  <SmartLink href={area.href} className="story-more">
                    {area.link}
                  </SmartLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Integrations: open .pg-flow animated wiring + circular .pg-duties chain */}
      <section id="integrations" className="storyline-band storyline-band-alt" aria-labelledby="integrations-title">
        <div className="wrap">
          <Reveal className="people-head">
            <h2 id="integrations-title">{integrationsPage.heading}</h2>
            <div className="people-aside">
              <p>{integrationsPage.lead}</p>
              <SmartLink href="/integrations/" className="story-more">
                {integrationsPage.heading}
              </SmartLink>
            </div>
          </Reveal>

          <div className="pg-flow hl-flow" aria-label={integrationsPage.heading}>
            <div className="pg-sources">
              <h3>{integrationsPage.sections[0]?.heading}</h3>
              <ul>
                {sourceNodes.map((src) => {
                  const Icon = src.icon;
                  const planned = statuses[src.id].label === 'Planned';
                  return (
                    <li key={src.id} className={planned ? 'is-planned' : ''}>
                      <Icon strokeWidth={1.4} aria-hidden="true" />
                      <div>
                        <h4>{c.statusText.names[src.id]}</h4>
                        <StatusChip id={src.id} withName={false} />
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

            <div className="pg-gate hl-gate">
              <span aria-hidden="true">
                <UserCheck strokeWidth={1.4} />
              </span>
              {gateText ? <p>{gateText}</p> : null}
            </div>

            <div className="pg-wire" aria-hidden="true" />

            <div className="pg-hub hl-hub" aria-hidden="true">
              <img src="/cyvorel-logo.svg" alt="" width="439" height="387" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Who does what: scroll-driven Oryzo-style editorial hero + role matrix */}
      <WhoEditorial />

      {/* 4. Resources: exact Cyvorel .pg-fan overlapping paper files */}
      <section id="resources" className="storyline-band storyline-band-alt hl-resources" aria-labelledby="resources-title">
        <div className="wrap">
          <Reveal className="people-head">
            <h2 id="resources-title">{resourcesPage.heading}</h2>
            <div className="people-aside">
              <p>{resourcesPage.lead}</p>
              <SmartLink href="/about/" className="story-more">
                {c.pages['/about/'].heading}
              </SmartLink>
            </div>
          </Reveal>

          <ul className="pg-fan hl-fan">
            {resourcePaths.map((path, i) => {
              const page = c.pages[path];
              return (
                <li key={path} style={{ ['--i' as string]: i - 2 }}>
                  <SmartLink href={path}>
                    <h3>{page.heading}</h3>
                    <p>{page.lead}</p>
                    <ArrowUpRight size={20} aria-hidden="true" />
                  </SmartLink>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

/**
 * Advice: three people-led services as tall panels. The one pointed at (or focused)
 * opens wide and says what it includes; the first is open to begin with.
 */
export function AdviceCards() {
  const { advice } = c;
  const [open, setOpen] = useState(0);
  return (
    <ol className="guides">
      {advice.services.map((service, i) => (
        <li
          key={service.title}
          className={i === open ? 'guide is-open' : 'guide'}
          tabIndex={0}
          onPointerEnter={() => setOpen(i)}
          onFocus={() => setOpen(i)}
        >
          {/* The first letters, huge, in place of a picture. */}
          <span className="guide-mono" aria-hidden="true">
            {service.title.split(' ').length > 1
              ? service.title.split(' ').map((word) => word[0]).join('')
              : service.title.slice(1)}
          </span>
          <span className="guide-num" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div className="guide-body">
            <h3>{service.title}</h3>
            <p className="guide-role">{service.expanded}</p>
            <div className="guide-more">
              <div>
                <p>{service.includes}</p>
                <p className="guide-provider">
                  {advice.providerLabel}: {service.provider}
                </p>
              </div>
            </div>
            <div className="guide-status">
              <StatusChip id={service.status} withName={false} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
