import { useEffect, useLayoutEffect, useRef } from 'react';
import { c } from '../i18n.ts';
import { LAUNCH_MODE } from '../config.ts';
import fallbackSvg from '../fallback.svg?raw';
import { mountScene } from '../lib/scene-loader.ts';
import {
  PrimaryButton,
  primaryAction,
  RoleList,
  ServiceCards,
  SolutionCards,
  StepCards,
} from '../components/site/parts.tsx';
import { ProductExample } from '../components/site/product-example.tsx';
import { ButtonLink } from '../components/ui/button.tsx';

export function Home({ builtDate }: { builtDate: string }) {
  const h = c.hero;
  const canvas = useRef<HTMLCanvasElement>(null);
  // The 3D layer starts after the page is on screen and stops when the page is left.
  useEffect(() => mountScene(canvas.current!), []);

  const hero = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const section = hero.current!;
    const root = document.documentElement;
    const place = () =>
      root.style.setProperty('--grid-start', `${section.offsetTop + section.offsetHeight}px`);
    place();
    const observer = new ResizeObserver(place);
    observer.observe(section);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--grid-start');
    };
  }, []);

  const legend = (
    <ul className="legend" aria-label={c.how.legendLabel}>
      <li>
        <span className="node node-agent" aria-hidden="true" />
        {c.how.legendAgent}
      </li>
      <li>
        <span className="node node-person" aria-hidden="true" />
        {c.how.legendPerson}
      </li>
    </ul>
  );

  return (
    <>
      <canvas id="scene" ref={canvas} aria-hidden="true" />
      <main id="main" tabIndex={-1}>
        <div className="frame">
          {/* Hero: Row B (6/6: title left, animated art right) + Row B (6/6: subtitles left, buttons lower right with blur) */}
          <section ref={hero} id="hero" className="hero" aria-labelledby="hero-title" data-scene="hero">
            <div className="row">
              <div className="cell cell-6">
                <h1 id="hero-title" className="cell-middle">
                  {h.title.slice(0, -h.titleAccent.length)}
                  <span>{h.titleAccent}</span>
                </h1>
              </div>
              <div className="cell cell-6 cell--visual hero-art" data-art>
                <div
                  className="fallback-art"
                  role="img"
                  aria-label={h.artAlt}
                  dangerouslySetInnerHTML={{ __html: fallbackSvg }}
                />
              </div>
            </div>
            <div className="row hero-blur">
              <div className="cell cell-6">
                <p className="hero-label">{h.category}</p>
                <p className="hero-support">{h.support}</p>
              </div>
              <div className="cell cell-6">
                <p className="hero-label">{c.ui.nextStep}</p>
                <div className="cell-bottom">
                  <p className="cta-row">
                    <PrimaryButton />{' '}
                    {LAUNCH_MODE === 'explore' ? null : (
                      <ButtonLink variant="secondary" href={c.secondaryAction.href}>
                        {c.secondaryAction.label}
                      </ButtonLink>
                    )}
                  </p>
                  <p className="muted">{h.terms}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Example: Row F head (6/6) + Row D (12) */}
          <section id="example" className="band" aria-labelledby="example-title" data-scene="example">
            <div className="row row-blur">
              <div className="cell cell-6">
                <h2 id="example-title">{c.example.title}</h2>
              </div>
              <div className="cell cell-6">
                <p>{c.example.intro}</p>
              </div>
            </div>
            <div className="row">
              <div className="cell cell-12 cell--flush">
                <ProductExample builtDate={builtDate} />
              </div>
            </div>
          </section>

          {/* Solutions: Row F head (6/6) + Row D (12) */}
          <section id="solutions" className="band" aria-labelledby="solutions-title" data-scene="solutions">
            <div className="row">
              <div className="cell cell-6">
                <h2 id="solutions-title">{c.solutions.title}</h2>
              </div>
              <div className="cell cell-6">
                <p>{c.solutions.intro}</p>
              </div>
            </div>
            <div className="row">
              <div className="cell cell-12 cell--flush">
                <SolutionCards level={3} />
              </div>
            </div>
          </section>

          {/* How it works: Row F head (6/6) + Row D (12) + Row F (6/6) */}
          <section id="how" className="band" aria-labelledby="how-title" data-scene="how">
            <div className="row">
              <div className="cell cell-6">
                <h2 id="how-title">{c.how.title}</h2>
              </div>
              <div className="cell cell-6">
                <p>{c.how.intro}</p>
                {legend}
              </div>
            </div>
            <div className="row">
              <div className="cell cell-12 cell--flush">
                <StepCards />
              </div>
            </div>
            <div className="row">
              <div className="cell cell-6">
                <h3 className="sub-title">{c.how.whoTitle}</h3>
              </div>
              <div className="cell cell-6 cell--flush">
                <RoleList />
              </div>
            </div>
          </section>

          {/* Advice & Closing */}
          <div data-scene="end">
            <section id="advice" className="band" aria-labelledby="advice-title">
              <div className="row">
                <div className="cell cell-6">
                  <h2 id="advice-title">{c.advice.title}</h2>
                </div>
                <div className="cell cell-6">
                  <p>{c.advice.intro}</p>
                </div>
              </div>
              <div className="row">
                <div className="cell cell-12 cell--flush">
                  <ServiceCards level={3} />
                </div>
              </div>
            </section>

            {/* Closing: Row H (6 / 3 / 3) */}
            <section id="next" className="band closing" aria-labelledby="next-title">
              <div className="row">
                <div className="cell cell-6">
                  <h2 id="next-title">{c.closing.title}</h2>
                </div>
                <div className="cell cell-3">
                  <p>{c.closing.text}</p>
                </div>
                <div className="cell cell-3">
                  <div className="cell-bottom">
                    <p className="cta-row">
                      <PrimaryButton />
                    </p>
                    <p className="muted">{primaryAction().note}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
