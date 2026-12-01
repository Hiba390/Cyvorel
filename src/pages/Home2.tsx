// The opening story of the home page. It plays by itself over the hero, one chapter
// after another, and then clears to show the hero. It can be skipped at any time.
import { Pause, Play, SkipForward, Stamp, UserCheck } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { c } from '../i18n.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import { Character, type Speaker } from '../components/site/story-cast.tsx';
import { PrimaryButton, primaryAction, RoleChip, StatusChip, Time } from '../components/site/parts.tsx';
import {
  CLUSTERS,
  createStoryFiles,
  LAST_CHAPTER,
  ORBIT,
  type StoryFiles,
} from '../components/site/story-files.ts';

/** Time each chapter stays up, in milliseconds. Chapters with more to read stay longer. */
const HOLD = [6400, 6000, 7600, 7400, 7600, 6400, 7000, 6600];
/** Time the story takes to clear. Matches .story-intro.is-leaving in styles.css. */
const LEAVE = 900;

/** Places a label on the same spot as a group of files. */
const spot = ([x, y]: [number, number]) =>
  ({ '--x': `${x * 100}%`, '--y': `${y * 100}%` }) as CSSProperties;

/** The picture that goes with each chapter, after the opening. */
function chapterVisuals(): ReactNode[] {
  const s = c.story;
  const e = c.example;
  // One invented record is followed through chapters three to five.
  const record = c.exampleRecords.find((item) => item.key === 'security')!;
  const [source, draft, decision, action, check] = record.steps;

  return [
    // 1. The problem: five separate heaps.
    <ul key="problem" className="story-spots">
      {c.solutions.items.map((area, i) => (
        <li key={area.key} className="story-chip is-loose" style={spot(CLUSTERS[i])}>
          {area.title}
        </li>
      ))}
    </ul>,
    // 2. The solution: one workspace.
    <div key="solution" className="story-hub">
      <img src="/cyvorel-logo.svg" alt="" width="55" height="48" />
      <strong>{s.workspace}</strong>
    </div>,
    // 3. The product in action.
    <div key="product" className="story-card">
      <p className="story-card-head">
        <strong>{record.heading}</strong>
        <span>{s.invented}</span>
      </p>
      <ol className="story-trail">
        {[source, draft, decision].map((step, i) => (
          <li key={step.title}>
            <span>{e.stages[i].name}</span>
            <p>{step.title}</p>
            {step.date ? <Time iso={step.date} /> : null}
          </li>
        ))}
      </ol>
    </div>,
    // 4. Agents help, people decide.
    <ol key="people" className="story-flow">
      <li className="is-agent">
        <RoleChip role="agent" />
        <strong>{e.stages[1].name}</strong>
        <p>{draft.title}</p>
      </li>
      <li className="is-person">
        <span className="story-mark">
          <UserCheck size={20} aria-hidden="true" />
        </span>
        <strong>{e.stages[2].name}</strong>
        <p>{c.how.who[1].text}</p>
      </li>
      <li className="is-approved">
        <span className="story-mark">
          <Stamp size={20} aria-hidden="true" />
        </span>
        <strong>{decision.title}</strong>
        <RoleChip role="person" />
      </li>
    </ol>,
    // 5. The outcome: one action card.
    <div key="outcome" className="story-card story-action">
      <p className="story-card-head">
        <strong>{action.title}</strong>
        <span>{s.invented}</span>
      </p>
      <dl>
        <div>
          <dt>{e.ownerLabel}</dt>
          <dd>{action.owner}</dd>
        </div>
        <div>
          <dt>{e.dueLabel}</dt>
          <dd>{action.due ? <Time iso={action.due} /> : null}</dd>
        </div>
        <div>
          <dt>{s.statusLabel}</dt>
          <dd className="story-open">{s.open}</dd>
        </div>
        <div>
          <dt>{e.stages[4].name}</dt>
          <dd>
            {check.title} {check.date ? <Time iso={check.date} /> : null}
          </dd>
        </div>
      </dl>
    </div>,
    // 6. The wider value: five areas around the platform.
    <div key="areas" className="story-orbit">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {ORBIT.map(([x, y]) => (
          <line key={`${x}-${y}`} x1="50" y1="52" x2={x * 100} y2={y * 100} />
        ))}
      </svg>
      <div className="story-core">
        <img src="/cyvorel-logo.svg" alt="" width="55" height="48" />
      </div>
      <ul className="story-spots">
        {c.solutions.items.map((area, i) => {
          const Icon = areaIcons[area.key];
          return (
            <li key={area.key} className="story-chip" style={spot(ORBIT[i])}>
              <Icon size={18} aria-hidden="true" />
              {area.title}
            </li>
          );
        })}
      </ul>
    </div>,
    // 7. Human expertise beside the workflow.
    <ul key="experts" className="story-experts">
      {c.advice.services.map((service) => (
        <li key={service.title}>
          <strong>{service.title}</strong>
          <span>{service.expanded}</span>
          <StatusChip id={service.status} withName={false} />
        </li>
      ))}
    </ul>,
    // 8. The files themselves draw the mark.
    null,
  ];
}

export function Home2({ onDone }: { onDone: () => void }) {
  const s = c.story;
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const files = useRef<StoryFiles>(null);
  const [chapter, setChapter] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  /** Time left for the chapter on screen, so resuming carries on where it stopped. */
  const left = useRef({ chapter: 0, time: 0 });
  const lenis = useLenis();
  const leave = useCallback(() => setLeaving(true), []);

  // The page underneath holds still while the story plays.
  useEffect(() => {
    scrollTo(0, 0);
    lenis?.stop();
    document.documentElement.classList.add('story-open');
    return () => {
      lenis?.start();
      document.documentElement.classList.remove('story-open');
    };
  }, [lenis]);

  useEffect(() => {
    files.current = createStoryFiles(canvas.current!, area.current!);
    return () => files.current?.dispose();
  }, []);

  // The first chapter waits for the loading screen to leave.
  useEffect(() => {
    const loading = !document.documentElement.classList.contains('no-loader');
    const wait = setTimeout(() => setChapter(1), loading ? 3000 : 500);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && leave();
    addEventListener('keydown', onKey);
    return () => {
      clearTimeout(wait);
      removeEventListener('keydown', onKey);
    };
  }, [leave]);

  useEffect(() => files.current?.pause(paused), [paused]);

  // Chapters follow one another. After the last one the story clears by itself.
  useEffect(() => {
    if (!chapter || leaving) return;
    files.current?.seek(chapter);
    if (left.current.chapter !== chapter) left.current = { chapter, time: HOLD[chapter - 1] };
    let timer = 0;
    let started = 0;
    // Stops the clock and keeps what is left of this chapter.
    const hold = () => {
      clearTimeout(timer);
      if (started) left.current.time = Math.max(600, left.current.time - (Date.now() - started));
      started = 0;
    };
    const run = () => {
      hold();
      if (paused || document.hidden) return;
      started = Date.now();
      timer = window.setTimeout(
        () => (chapter < LAST_CHAPTER ? setChapter(chapter + 1) : leave()),
        left.current.time,
      );
    };
    run();
    // A tab in the background does not use up the story.
    document.addEventListener('visibilitychange', run);
    return () => {
      hold();
      document.removeEventListener('visibilitychange', run);
    };
  }, [chapter, leaving, paused, leave]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onDone, LEAVE);
    return () => clearTimeout(timer);
  }, [leaving, onDone]);

  const visuals = chapterVisuals();

  return (
    <section
      ref={root}
      className={leaving ? 'story-intro is-leaving' : 'story-intro'}
      aria-label={s.label}
      data-chapter={chapter}
    >
      {/* The comic panel the story is drawn in. */}
      <div className="story-panel" aria-hidden="true" />
      <canvas ref={canvas} className="story-files" aria-hidden="true" />
      <div ref={area} className="story-area" aria-hidden="true" />

      {s.chapters.map((item, i) => {
        const number = i + 1;
        const active = chapter === number;
        return (
          <div
            key={item.title}
            className={`story-chapter chapter-${number}${active ? ' is-active' : ''}`}
            inert={!active}
          >
            <div className="story-note">
              <h2>{item.title}</h2>
              <p>{item.body}</p>
              {number === LAST_CHAPTER ? (
                <>
                  <p className="cta-row">
                    <PrimaryButton />
                  </p>
                  <p className="story-small">{primaryAction().note}</p>
                </>
              ) : null}
            </div>
            {visuals[i] ? <div className="story-visual">{visuals[i]}</div> : null}
            <div className="story-dialogue">
              <figure>
                <Character who={item.speaker as Speaker} />
                <figcaption>{s.cast[item.speaker as Speaker]}</figcaption>
              </figure>
              <blockquote className="story-bubble">{item.line}</blockquote>
            </div>
          </div>
        );
      })}

      <div className="story-controls">
        <button type="button" className="button button-secondary" onClick={() => setPaused(!paused)}>
          {paused ? s.resume : s.pause}
          {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
        </button>
        <button type="button" className="button button-secondary" onClick={leave}>
          {s.skip}
          <SkipForward size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
