// The home page: one story told by scrolling, then advice from people and a closing action.
import { useEffect, useRef } from 'react';
import { c } from '../i18n.ts';
import { mountScene } from '../lib/scene-loader.ts';
import { AdviceCards, StorylineSections } from '../components/site/home-sections.tsx';
import { PrimaryButton, primaryAction } from '../components/site/parts.tsx';
import { Reveal } from '../components/site/reveal.tsx';
import { SmartLink } from '../components/site/smart-link.tsx';
import { Story } from '../components/site/story.tsx';

export function Home({ builtDate: _builtDate }: { builtDate: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  // The 3D layer starts once the page is on screen and stops when the page is left.
  useEffect(() => mountScene(canvas.current!), []);

  // Isolate home sections: only the section currently reached in the viewport is visible.
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sections = Array.from(
      main.querySelectorAll<HTMLElement>(
        '#how-it-works, #integrations, #who, #resources, #advice, #next',
      ),
    );
    const story = main.querySelector<HTMLElement>('.story');
    if (!sections.length) return;

    main.dataset.sectionIsolate = '1';

    let raf = 0;
    const update = () => {
      raf = 0;
      const probeY = window.innerHeight * 0.48;
      const storyRect = story?.getBoundingClientRect();
      if (storyRect && storyRect.bottom > probeY) {
        sections.forEach((sec) => delete sec.dataset.sectionActive);
        return;
      }

      let active: HTMLElement | null = null;
      for (const sec of sections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          active = sec;
          break;
        }
      }
      if (!active && sections.length) {
        const last = sections[sections.length - 1];
        if (last.getBoundingClientRect().top < probeY) active = last;
      }

      sections.forEach((sec) => {
        if (sec === active) sec.dataset.sectionActive = 'true';
        else delete sec.dataset.sectionActive;
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    addEventListener('hashchange', schedule, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      delete main.dataset.sectionIsolate;
      sections.forEach((sec) => delete sec.dataset.sectionActive);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      removeEventListener('hashchange', schedule);
    };
  }, []);

  return (
    <>
      {/* A pale studio light behind the 3D mark, below its canvas. */}
      <div id="story-sky" className="story-sky" aria-hidden="true">
        <span className="story-word" />
      </div>
      <canvas id="scene" ref={canvas} aria-hidden="true" />
      <main id="main" tabIndex={-1}>
        <Story />

        <StorylineSections />

        {/* Advice from people. */}
        <section id="advice" className="people" aria-labelledby="advice-title">
          <div className="wrap">
            <Reveal className="people-head">
              {/* A quiet first half over a huge second half. */}
              <h2 id="advice-title">
                {c.advice.title.split(/(?<=[,،])\s*/).map((part) => (
                  <span key={part}>{part} </span>
                ))}
              </h2>
              <div className="people-aside">
                <p>{c.advice.intro}</p>
                <SmartLink href="/advice/" className="story-more">
                  {c.pages['/advice/'].heading}
                </SmartLink>
              </div>
            </Reveal>
            <AdviceCards />
            <p className="people-independent">{c.advice.independent}</p>
          </div>
        </section>

        {/* Closing: the story ends where it began, with the mark and one action. */}
        <section id="next" className="finale" aria-labelledby="next-title" data-scene="end">
          <h2 id="next-title">{c.closing.title}</h2>
          <div className="finale-mark" data-orb="end" aria-hidden="true" />
          <div className="finale-foot">
            <p className="finale-text">{c.closing.text}</p>
            <div>
              <p className="cta-row">
                <PrimaryButton />
              </p>
              <p className="muted">{primaryAction().note}</p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
