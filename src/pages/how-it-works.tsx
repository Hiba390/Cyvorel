// How it works: the six steps stand round a circle, and scrolling turns through them.
// Without JavaScript, or with reduced motion, they are simply listed.
import { useEffect, useRef } from 'react';
import type * as en from '../copy.ts';
import { c } from '../i18n.ts';
import { Closing, Duties, HomeCrumb, useFilm } from '../components/site/page-kit.tsx';
import { RoleList, StatusList, StepDetail } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { cn } from '../lib/utils.ts';

/** Scrolling from one step to the next, as a share of the screen's height. */
const STRIDE = 55;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function Cycle({ page }: { page: en.PageCopy }) {
  const track = useRef<HTMLElement>(null);
  const film = useFilm();
  const steps = c.how.steps;

  useEffect(() => {
    const el = track.current;
    if (!film || !el) return;
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.pg-step'));
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('.pg-ring li'));
    let raf = 0;
    // Glides after the scroll, so the jumps of a mouse wheel play out as movement.
    let reel = -1;
    let last = performance.now();
    const paint = () => {
      raf = 0;
      const time = performance.now();
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      const box = el.getBoundingClientRect();
      const span = Math.max(1, box.height - innerHeight);
      const target = clamp01(-box.top / span) * (steps.length - 1);
      reel =
        reel < 0 || Math.abs(target - reel) > 2
          ? target
          : reel + (target - reel) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - reel) < 0.001) reel = target;
      el.style.setProperty('--reel', reel.toFixed(3));
      rows.forEach((row, i) => {
        const d = i - reel;
        row.style.setProperty('--d', d.toFixed(3));
        row.style.setProperty('--seen', clamp01((0.5 - Math.abs(d)) / 0.3).toFixed(3));
        row.toggleAttribute('data-on', Math.round(reel) === i);
        nodes[i].toggleAttribute('data-on', Math.round(reel) === i);
        nodes[i].toggleAttribute('data-done', i < reel - 0.5);
      });
      if (reel !== target) schedule();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    // A link to one step arrives before the circle is built, so it is followed again.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, [film, steps.length]);

  return (
    <section
      ref={track}
      id="steps"
      className={cn('pg-cycle', film && 'is-film')}
      style={film ? { height: `calc(100svh + ${(steps.length - 1) * STRIDE}svh)` } : undefined}
    >
      {film
        ? steps.map((step, i) => (
            <span
              key={step.title}
              id={`step-${i + 1}`}
              className="pg-anchor"
              style={{ top: `${i * STRIDE}svh` }}
            />
          ))
        : null}
      <div className="pg-cycle-stage">
        <div className="pg-cycle-head">
          <HomeCrumb />
          <h1>{page.heading}</h1>
          <p>{page.lead}</p>
        </div>

        <div className="pg-ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="42" />
            <circle className="pg-ring-drawn" cx="50" cy="50" r="42" pathLength={steps.length} />
          </svg>
          <div className="pg-ring-title">
            <h2>{c.how.title}</h2>
            <p>{c.how.intro}</p>
          </div>
          <ol aria-hidden="true">
            {steps.map((step, i) => {
              const angle = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <li
                  key={step.title}
                  style={{
                    left: `${(50 + Math.cos(angle) * 42).toFixed(2)}%`,
                    top: `${(50 + Math.sin(angle) * 42).toFixed(2)}%`,
                  }}
                >
                  {i + 1}
                </li>
              );
            })}
          </ol>
        </div>

        <ol className="pg-steps">
          {steps.map((step, i) => (
            <li key={step.title} id={film ? undefined : `step-${i + 1}`} className="pg-step">
              <span aria-hidden="true">{i + 1}</span>
              <h3>{step.title}</h3>
              <StepDetail step={step} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function HowItWorks({ page }: { page: en.PageCopy }) {
  const details = c.exampleDetails;
  return (
    <main id="main" tabIndex={-1} className="page pg">
      <Cycle page={page} />

      <section className="pg-section">
        <Reveal>
          <h2 className="pg-title">{c.how.whoTitle}</h2>
        </Reveal>
        <div className="pg-who">
          <RoleList />
        </div>
      </section>

      <section className="pg-section" id="example-details">
        <Reveal className="pg-row">
          <h2>{details.heading}</h2>
          <div>
            {details.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <StatusList keys={details.statuses} />
          </div>
        </Reveal>
      </section>

      <Duties page={page} />
      <Closing page={page} />
    </main>
  );
}
