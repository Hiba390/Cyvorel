// The home page: pinned scroll-cinema opening (Logo -> Hero -> Cluster of 5 files),
// followed by the record explorer, review loop, advice, and closing sections.
import { useEffect, useRef } from 'react';
import { c } from '../i18n.ts';
import { mountScene } from '../lib/scene-loader.ts';
import {
  AdviceCards,
  CinemaStage,
  LoopRing,
} from '../components/site/home-sections.tsx';
import { PrimaryButton, primaryAction } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';

export function Home({ builtDate: _builtDate }: { builtDate: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  // The 3D layer starts once the page is on screen and stops when the page is left.
  useEffect(() => mountScene(canvas.current!), []);

  return (
    <>
      <canvas id="scene" ref={canvas} aria-hidden="true" />
      <main id="main" tabIndex={-1}>
        <CinemaStage />

        {/* The loop: six steps turned as a ring while the section is pinned to one screen. */}
        <section id="how" className="band band-tint how-band" aria-labelledby="how-title" data-scene="how">
          <LoopRing />
        </section>

        {/* Advice from people. */}
        <section id="advice" className="band" aria-labelledby="advice-title">
          <div className="wrap">
            <Reveal className="band-head center">
              <h2 id="advice-title">{c.advice.title}</h2>
            </Reveal>
            <AdviceCards />
            <p className="more-link">
              <SmartLink href="/advice/">{c.pages['/advice/'].heading}</SmartLink>
            </p>
          </div>
        </section>

        {/* Closing: one action. */}
        <section id="next" className="band closing" aria-labelledby="next-title" data-scene="end">
          <div className="wrap">
            <Reveal className="closing-panel">
              <div>
                <h2 id="next-title">{c.closing.title}</h2>
                <p>{c.closing.text}</p>
                <p className="cta-row">
                  <PrimaryButton />
                </p>
                <p className="muted">{primaryAction().note}</p>
              </div>
              <div className="closing-orb" data-orb="end" aria-hidden="true" />
            </Reveal>
          </div>
        </section>
      </main>
    </>
  );
}
