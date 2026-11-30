// Turns copy.ts into static HTML. Runs at build time (and in the dev server),
// so every page is complete without JavaScript or WebGL.

import { renderToString } from 'react-dom/server';
import * as c from './copy.ts';
import { headerElement } from './header.ts';
import { statuses, type StatusKey } from './data/status.ts';
import { ENQUIRY_EMAIL, LAUNCH_MODE, SIGN_IN_URL } from './config.ts';

export interface RenderContext {
  /** ISO date of the build, shown on the example ribbon. */
  builtDate: string;
  /** Inline markup of src/fallback.svg. */
  fallbackSvg: string;
}

export interface RenderedPage {
  title: string;
  description: string;
  bodyClass: string;
  body: string;
}

export const routes: string[] = ['/', ...Object.keys(c.pages)];

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));

const time = (iso: string) => `<time datetime="${iso}">${shortDate(iso)}</time>`;

const primary = c.actions[LAUNCH_MODE];

const todo = (text: string) =>
  `<span class="todo"><strong>${c.ui.todo}</strong> ${esc(text)}</span>`;

function statusChip(key: StatusKey, withName = true): string {
  const s = statuses[key];
  const tone =
    s.label === 'Available' ? 'ok' : s.label === 'Planned' ? 'unavailable' : 'warn';
  return `<span class="status">${
    withName ? `<span class="status-name">${esc(s.name)}</span> ` : ''
  }<span class="chip chip-${tone}">${esc(s.label)}</span> <span class="as-of">${c.ui.asOf} ${time(s.asOf)}</span></span>`;
}

const statusList = (keys: readonly string[]) =>
  keys.length
    ? `<ul class="status-list">${keys
        .map((k) => `<li>${statusChip(k as StatusKey)}</li>`)
        .join('')}</ul>`
    : '';

const roleChip = (role: 'agent' | 'person') =>
  `<span class="role role-${role}"><span class="role-mark" aria-hidden="true"></span>${c.roles[role]}</span>`;

const primaryButton = (extra = '') =>
  `<a class="button ${extra}" href="${primary.href}" data-primary>${primary.label}</a>`;

const header = (path: string) =>
  `<header class="site-header" data-path="${path}">${renderToString(headerElement(path))}</header>`;

function footer(): string {
  const f = c.footer;
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <h2>${f.companyTitle}</h2>
      <p>${todo(f.legalName)}</p>
      <p>${todo(f.address)}</p>
      <p>${todo(f.registration)}</p>
    </div>
    <div>
      <h2>${f.linksTitle}</h2>
      <ul>${[...f.links, { label: c.ui.signIn, href: SIGN_IN_URL }]
        .map((l) => `<li><a href="${l.href}">${l.label}</a></li>`)
        .join('')}</ul>
    </div>
  </div>
</footer>`;
}

const sectionHead = (id: string, s: { title: string; intro: string }) =>
  `<h2 id="${id}-title">${s.title}</h2><p class="lead">${s.intro}</p>`;

function solutionCards(level: 2 | 3): string {
  return `<ul class="solution-list">${c.solutions.items
    .map(
      (s) => `<li class="solution" data-area="${s.key}">
      <h${level}>${s.title}</h${level}>
      <p>${esc(s.example)}</p>
      <a class="more" href="${s.href}">${s.link}</a>
    </li>`,
    )
    .join('')}</ul>`;
}

function howSteps(level: 2 | 3): string {
  return `<ol class="steps">${c.how.steps
    .map(
      (s, i) => `<li class="step" data-step="${i}">
      <span class="step-number" aria-hidden="true">${i + 1}</span>
      <div>
        <h${level}>${s.title}</h${level}>
        <p>${s.body}</p>
        <p class="roles">${s.roles.map(roleChip).join(' ')}</p>
        ${statusList(s.statuses)}
      </div>
    </li>`,
    )
    .join('')}</ol>`;
}

function whoBlock(level: 2 | 3): string {
  return `<div class="who">
    <h${level}>${c.how.whoTitle}</h${level}>
    <dl>${c.how.who
      .map(
        (w) =>
          `<div><dt>${w.name}</dt><dd>${w.text}${'status' in w && w.status ? ` ${statusChip(w.status, false)}` : ''}</dd></div>`,
      )
      .join('')}</dl>
  </div>`;
}

function serviceCards(level: 2 | 3): string {
  const a = c.advice;
  return `<ul class="service-list">${a.services
    .map(
      (s) => `<li class="service">
      <h${level}>${s.title}</h${level}>
      <p class="muted">${s.expanded}</p>
      <dl>
        <div><dt>${a.providerLabel}</dt><dd>${todo(s.provider)}</dd></div>
        <div><dt>${a.includesLabel}</dt><dd>${s.includes}</dd></div>
        <div><dt>${a.availabilityLabel}</dt><dd>${statusChip(s.status, false)}</dd></div>
      </dl>
    </li>`,
    )
    .join('')}</ul><p class="note">${a.independent}</p>`;
}

function productPanel(ctx: RenderContext): string {
  const e = c.example;
  const label = { date: e.dateLabel, owner: e.ownerLabel, due: e.dueLabel };
  const value = (v: string) => (/^\d{4}-/.test(v) ? time(v) : v);
  const facts = (list: { label: string; value: string }[]) =>
    list
      .map(
        (f) => `<div><dt>${label[f.label as keyof typeof label]}</dt><dd>${value(f.value)}</dd></div>`,
      )
      .join('');
  const action = e.steps[3];
  const nextCheck = e.steps[4].facts[0].value;
  return `<figure class="product">
    <div class="app" role="group" aria-label="${e.panelLabel}">
      <p class="ribbon">${e.ribbon} ${time(ctx.builtDate)}</p>
      <div class="app-body">
        <div class="app-side" aria-hidden="true"><ul>${e.areas
          .map((a) => `<li${a === e.currentArea ? ' class="current"' : ''}>${a}</li>`)
          .join('')}</ul></div>
        <div class="app-main">
          <div class="app-head">
            <p>${e.org}</p>
            <h3>${e.recordTitle}</h3>
          </div>
          <ol class="timeline">${e.steps
            .map(
              (s) => `<li class="by-${s.role}">
              <p class="stage"><span>${s.stage}</span> ${roleChip(s.role)}</p>
              <p class="item-title">${s.title}</p>
              <p>${s.body}</p>
              ${s.facts.length ? `<dl class="facts">${facts(s.facts)}</dl>` : ''}
            </li>`,
            )
            .join('')}</ol>
        </div>
        <div class="app-aside">
          <h4>${e.nextTitle}</h4>
          <div class="next-card">
            <p class="item-title">${action.title}</p>
            <dl>${facts(action.facts)}<div><dt>${e.nextCheckLabel}</dt><dd>${time(nextCheck)}</dd></div></dl>
          </div>
          <h4>${e.openTitle}</h4>
          <ul class="open-list">${e.open.map((o) => `<li>${o}</li>`).join('')}</ul>
        </div>
      </div>
    </div>
    <figcaption>${e.caption} <a href="/how-it-works/#example-details" aria-label="${e.detailsAria}">${e.details}</a></figcaption>
  </figure>`;
}

const closingBlock = () => `<div class="closing-block">
  <h2 id="next-title">${c.closing.title}</h2>
  <p class="lead">${c.closing.text}</p>
  <p class="cta-row">${primaryButton()}</p>
  <p class="muted">${primary.note}</p>
</div>`;

function home(ctx: RenderContext): string {
  const h = c.hero;
  const secondary =
    LAUNCH_MODE === 'explore'
      ? ''
      : `<a class="button button-secondary" href="${c.secondaryAction.href}">${c.secondaryAction.label}</a>`;
  return `<canvas id="scene" aria-hidden="true"></canvas>
<main id="main" tabindex="-1">
  <section id="hero" class="hero" aria-labelledby="hero-title" data-scene="hero">
    <div class="wrap hero-stack">
      <p class="category">${h.category}</p>
      <div class="hero-stage">
        <h1 id="hero-title"><span>${h.title.replace(h.titleBreak, '').trim()}</span> <span>${h.titleBreak}</span></h1>
        <div class="hero-art" data-art>
          <div class="fallback-art" role="img" aria-label="${h.artAlt}">${ctx.fallbackSvg}</div>
        </div>
      </div>
      <div class="hero-foot">
        <p class="lead">${h.support}</p>
        <p class="cta-row">${primaryButton()} ${secondary}</p>
        <p class="muted">${h.terms}</p>
        <p class="scene-badge">${c.scene.badge}</p>
      </div>
    </div>
  </section>
  <section id="example" class="showcase" aria-labelledby="example-title" data-scene="example">
    <div class="wrap">
      <div class="showcase-head">
        <h2 id="example-title">${c.example.title}</h2>
        <p>${c.example.intro}</p>
      </div>
      ${productPanel(ctx)}
    </div>
  </section>
  <section id="solutions" aria-labelledby="solutions-title" data-scene="solutions">
    <div class="wrap split">
      <div class="copy">
        <div class="section-head">${sectionHead('solutions', c.solutions)}</div>
        ${solutionCards(3)}
      </div>
    </div>
  </section>
  <section id="how" aria-labelledby="how-title" data-scene="how">
    <div class="wrap split">
      <div class="copy">
        <div class="section-head">${sectionHead('how', c.how)}
          <ul class="legend" aria-label="${c.how.legendLabel}">
            <li><span class="node node-agent" aria-hidden="true"></span>${c.how.legendAgent}</li>
            <li><span class="node node-person" aria-hidden="true"></span>${c.how.legendPerson}</li>
          </ul>
        </div>
        ${howSteps(3)}
        ${whoBlock(3)}
      </div>
    </div>
  </section>
  <div data-scene="end">
    <section id="advice" aria-labelledby="advice-title">
      <div class="wrap">
        <div class="section-head">${sectionHead('advice', c.advice)}</div>
        ${serviceCards(3)}
      </div>
    </section>
    <section id="next" class="closing" aria-labelledby="next-title">
      <div class="wrap split">${closingBlock()}</div>
    </section>
  </div>
</main>`;
}

function section(s: c.Section): string {
  return `<section class="prose">
    <h2>${s.heading}</h2>
    ${(s.paragraphs ?? []).map((p) => `<p>${p}</p>`).join('')}
    ${s.list ? `<ul>${s.list.map((i) => `<li>${i}</li>`).join('')}</ul>` : ''}
    ${statusList(s.statuses ?? [])}
    ${(s.todo ?? []).map((t) => `<p>${todo(t)}</p>`).join('')}
  </section>`;
}

function extras(path: string): string {
  if (path === '/solutions/') return solutionCards(2);
  if (path === '/advice/') return serviceCards(2);
  if (path === '/how-it-works/') {
    const d = c.exampleDetails;
    return `${howSteps(2)}${whoBlock(2)}
      <section class="prose" id="example-details">
        <h2>${d.heading}</h2>
        ${d.paragraphs.map((p) => `<p>${p}</p>`).join('')}
        ${statusList(d.statuses)}
      </section>`;
  }
  if (path === '/contact/' || path === '/request-access/') {
    return `<p class="card contact">${c.contactEmail.label} ${
      ENQUIRY_EMAIL
        ? `<a href="mailto:${ENQUIRY_EMAIL}">${ENQUIRY_EMAIL}</a>`
        : todo(c.contactEmail.todo)
    }</p>`;
  }
  return '';
}

function stub(path: string, page: c.PageCopy): string {
  const a = c.accountability;
  const acc = page.accountability;
  // The enquiry route is the primary destination, so it offers the example instead of itself.
  const next =
    page.next === 'primary'
      ? `<p>${primary.note}</p><p class="cta-row">${primaryButton()}</p>`
      : `<p>${page.next.text}</p><p class="cta-row"><a class="button" href="${page.next.href}">${page.next.label}</a></p>`;
  return `<main id="main" tabindex="-1" class="page">
  <div class="wrap narrow">
    <p class="crumbs"><a href="/">${c.ui.breadcrumbHome}</a></p>
    <h1>${page.heading}</h1>
    <p class="lead">${page.lead}</p>
    ${extras(path)}
    ${page.sections.map(section).join('')}
    ${
      acc
        ? `<section class="card accountability"><h2>${a.title}</h2><dl>
        <div><dt>${a.performs}</dt><dd>${acc.performs}</dd></div>
        <div><dt>${a.reviews}</dt><dd>${acc.reviews}</dd></div>
        <div><dt>${a.approves}</dt><dd>${acc.approves}</dd></div>
      </dl></section>`
        : ''
    }
    <section class="next-step"><h2>${c.ui.nextStep}</h2>${next}</section>
  </div>
</main>`;
}

const notFound = () => `<main id="main" tabindex="-1" class="page">
  <div class="wrap narrow">
    <h1>${c.notFound.heading}</h1>
    <p class="lead">${c.notFound.lead}</p>
    <p class="cta-row"><a class="button" href="/">${c.notFound.link}</a></p>
  </div>
</main>`;

export function renderPage(path: string, ctx: RenderContext): RenderedPage {
  const isHome = path === '/';
  const page = c.pages[path];
  const main = isHome ? home(ctx) : page ? stub(path, page) : notFound();
  return {
    title: c.brand.meta,
    description: c.brand.meta,
    bodyClass: isHome ? 'is-home' : 'is-page',
    body: `<a class="skip-link" href="#main">${c.ui.skip}</a>
${header(isHome || page ? path : '/404')}
${main}
${footer()}`,
  };
}

/** Fills the placeholders of index.html. */
export function fillTemplate(template: string, page: RenderedPage): string {
  return template
    .replaceAll('%TITLE%', esc(page.title))
    .replaceAll('%DESCRIPTION%', esc(page.description))
    .replace('%BODY_CLASS%', page.bodyClass)
    .replace('<!--app-->', () => page.body);
}
