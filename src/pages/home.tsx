import { useEffect, useLayoutEffect, useRef } from 'react';
import { c } from '../i18n.ts';
import { LAUNCH_MODE } from '../config.ts';
import fallbackSvg from '../fallback.svg?raw';
import { mountScene } from '../lib/scene-loader.ts';
import {
  Band,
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
        <section ref={hero} id="hero" className="hero" aria-labelledby="hero-title" data-scene="hero">
          <div className="hero-frame">
            <div className="hero-top">
              <h1 id="hero-title">
                {h.title.slice(0, -h.titleAccent.length)}
                <span>{h.titleAccent}</span>
              </h1>
              <div className="hero-art" data-art>
                <div
                  className="fallback-art"
                  role="img"
                  aria-label={h.artAlt}
                  dangerouslySetInnerHTML={{ __html: fallbackSvg }}
                />
              </div>
              <p className="scene-badge">{c.scene.badge}</p>
            </div>
            <div className="hero-bottom">
              <div className="hero-cell">
                <p className="hero-label">{h.category}</p>
                <p className="hero-support">{h.support}</p>
              </div>
              <div className="hero-cell hero-actions">
                <p className="hero-label">{c.ui.nextStep}</p>
                <div>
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
          </div>
        </section>
        <Band
          id="example"
          scene="example"
          title={c.example.title}
          side={<p>{c.example.intro}</p>}
        >
          <ProductExample builtDate={builtDate} />
        </Band>
        <Band
          id="solutions"
          scene="solutions"
          title={c.solutions.title}
          side={<p>{c.solutions.intro}</p>}
        >
          <SolutionCards level={3} />
        </Band>
        <Band
          id="how"
          scene="how"
          title={c.how.title}
          side={
            <>
              <p>{c.how.intro}</p>
              {legend}
            </>
          }
        >
          <StepCards />
          <h3 className="sub-title">{c.how.whoTitle}</h3>
          <RoleList />
        </Band>
        <div data-scene="end">
          <Band id="advice" title={c.advice.title} side={<p>{c.advice.intro}</p>}>
            <ServiceCards level={3} />
          </Band>
          <Band
            id="next"
            className="closing"
            title={c.closing.title}
            side={
              <>
                <p>{c.closing.text}</p>
                <p className="cta-row">
                  <PrimaryButton />
                </p>
                <p className="muted">{primaryAction().note}</p>
              </>
            }
          />
        </div>
      </main>
    </>
  );
}
