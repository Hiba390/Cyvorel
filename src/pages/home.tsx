import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { c } from '../i18n.ts';
import { LAUNCH_MODE } from '../config.ts';
import fallbackSvg from '../fallback.svg?raw';
import { mountScene } from '../lib/scene-loader.ts';
import {
  PrimaryButton,
  primaryAction,
  ServiceCards,
  SolutionCards,
} from '../components/site/parts.tsx';
import { ProductExample } from '../components/site/product-example.tsx';
import DitherDivider from '../components/site/dither-divider.tsx';
import ShoreWaves from '../components/site/shore-waves.tsx';
import HowChainSection from '../components/site/how-chain-section.tsx';
import { ButtonLink } from '../components/ui/button.tsx';
import { Home2 } from './Home2.tsx';

/** The story plays once each time the site is loaded, not on every return to the page. */
let storyPlayed = false;

export function Home({ builtDate, replay = false }: { builtDate: string; replay?: boolean }) {
  const h = c.hero;
  const canvas = useRef<HTMLCanvasElement>(null);
  // The built page is the hero. In the browser the story is laid over it first, unless
  // motion is reduced or the address points further down the page.
  const [story, setStory] = useState<'unknown' | 'playing' | 'done'>('unknown');
  useLayoutEffect(() => {
    const wanted =
      (replay || (!storyPlayed && !location.hash)) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStory(wanted ? 'playing' : 'done');
  }, [replay]);
  // Leaving the page part way through counts as having seen it.
  useEffect(
    () => () => {
      storyPlayed = true;
    },
    [],
  );
  const endStory = useCallback(() => {
    storyPlayed = true;
    setStory('done');
    document.getElementById('main')?.focus({ preventScroll: true });
  }, []);

  // The 3D layer starts once the hero is in view, so its entrance is seen, and stops
  // when the page is left.
  useEffect(() => (story === 'done' ? mountScene(canvas.current!) : undefined), [story]);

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

  // The 3D scene is not drawn once the five areas have scrolled past.
  useEffect(() => {
    const el = canvas.current;
    const sol = document.getElementById('solutions');
    if (!el || !sol) return;
    const onScroll = () => {
      const past = sol.getBoundingClientRect().bottom <= 0;
      el.style.visibility = past ? 'hidden' : 'visible';
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {story === 'playing' ? <Home2 onDone={endStory} /> : null}
      <canvas id="scene" ref={canvas} aria-hidden="true" />
      <main id="main" tabIndex={-1} inert={story === 'playing'}>
        <div className="frame">
          {/* Hero: title and actions beside the artwork, the summary across the full width. */}
          <section ref={hero} id="hero" className="hero" aria-labelledby="hero-title" data-scene="hero">
            <div className="row">
              <div className="cell cell-6">
                <p className="hero-category">{h.category}</p>
                <h1 id="hero-title">
                  {h.title.slice(0, -h.titleAccent.length)}
                  <span>{h.titleAccent}</span>
                </h1>
                <div className="hero-actions-below">
                  <p className="cta-row">
                    <PrimaryButton />{' '}
                    {LAUNCH_MODE === 'explore' ? null : (
                      <ButtonLink variant="secondary" href={c.secondaryAction.href}>
                        {c.secondaryAction.label}
                      </ButtonLink>
                    )}
                  </p>
                </div>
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
            <div className="row row-blur hero-pane">
              <div className="cell cell-12">
                <p className="hero-support">{h.support}</p>
              </div>
            </div>
          </section>

          <div className="section-divider">
            <DitherDivider variant="rain" />
          </div>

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
            <div className="row row-blur">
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

          <HowChainSection />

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

            <div className="section-divider">
              <ShoreWaves />
            </div>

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
