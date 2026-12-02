// The opening story of the home page. It plays by itself over the hero, one chapter
// after another: files drift and regroup in the open space while a box at the lower
// left tells each step, and then the story clears to show the hero. Pause holds it and
// Skip leaves it; the arrow keys step through it. The camera and the tilts are slight, only enough to follow the story.
import { Stamp, UserCheck } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { c } from '../i18n.ts';
import { areaIcons } from '../components/site/area-icons.ts';
import { PrimaryButton, primaryAction, RoleChip, StatusChip, Time } from '../components/site/parts.tsx';
import {
  CLUSTERS,
  createStoryFiles,
  LAST_CHAPTER,
  ORBIT,
  type StoryFiles,
} from '../components/site/story-files.ts';

/** Time each chapter stays up, in milliseconds. */
const HOLD = 6800;
/** The last chapter stays longer, as it holds the way on. */
const HOLD_LAST = 9000;
/** Time the story takes to clear. Matches .story-intro.is-leaving in styles.css. */
const LEAVE = 800;

/** Places a label on the same spot as a group of files. */
const spot = ([x, y]: [number, number]) =>
  ({ '--x': `${x * 100}%`, '--y': `${y * 100}%` }) as CSSProperties;

/**
 * A note on a picture: a small circle on the spot, a thin curved line leading away from
 * it, and a few words at the end. `side` puts the circle on the end edge of its parent,
 * on its upper edge or on its lower edge. The line bends up or down.
 */
function Pin({
  text,
  side = 'end',
  bend = 'up',
  delay = 0.9,
}: {
  text: string;
  side?: 'end' | 'top' | 'bottom';
  bend?: 'up' | 'down';
  delay?: number;
}) {
  return (
    <span
      className={`story-pin is-${side} bends-${bend}`}
      style={{ '--delay': `${delay}s` } as CSSProperties}
      aria-hidden="true"
    >
      <i className="story-dot" />
      <svg className="story-wire" viewBox="0 0 64 32" preserveAspectRatio="none">
        <path
          pathLength="1"
          d={bend === 'up' ? 'M0 32 C 22 32, 30 6, 64 4' : 'M0 0 C 22 0, 30 26, 64 28'}
        />
      </svg>
      <span className="story-label">{text}</span>
    </span>
  );
}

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
          {i === 0 ? <Pin text={s.notes.separate} bend="up" delay={1} /> : null}
          {i === 3 ? <Pin text={s.notes.owners} bend="down" delay={1.4} /> : null}
        </li>
      ))}
    </ul>,
    // 2. The solution: one workspace.
    <div key="solution" className="story-hub">
      <img src="/cyvorel-logo.svg" alt="" width="55" height="48" />
      <strong>{s.workspace}</strong>
      <Pin text={s.notes.together} side="top" delay={1} />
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
            <Pin
              text={[s.notes.collected, s.notes.drafted, s.notes.decided][i]}
              bend="up"
              delay={0.9 + i * 0.45}
            />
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
        <Pin text={s.notes.agentDrafts} side="top" delay={0.9} />
      </li>
      <li className="is-person">
        <span className="story-mark">
          <UserCheck size={20} aria-hidden="true" />
        </span>
        <strong>{e.stages[2].name}</strong>
        <p>{c.how.who[1].text}</p>
        <Pin text={s.notes.personReviews} side="top" delay={1.3} />
      </li>
      <li className="is-approved">
        <span className="story-mark">
          <Stamp size={20} aria-hidden="true" />
        </span>
        <strong>{decision.title}</strong>
        <RoleChip role="person" />
        <Pin text={s.notes.recorded} side="top" delay={1.7} />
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
          <Pin text={s.notes.owner} bend="up" delay={0.9} />
        </div>
        <div>
          <dt>{e.dueLabel}</dt>
          <dd>{action.due ? <Time iso={action.due} /> : null}</dd>
          <Pin text={s.notes.due} bend="up" delay={1.3} />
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
          <Pin text={s.notes.recheck} bend="up" delay={1.7} />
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
        <Pin text={s.notes.samePath} side="bottom" bend="down" delay={1} />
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
  const canvas = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const files = useRef<StoryFiles>(null);
  /** 0 is the opening, 1 to 8 the chapters. */
  const [chapter, setChapter] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  /** The pointer or keyboard focus is in the box: the story waits. */
  const [held, setHeld] = useState(false);
  /** Time left for the chapter on screen, so resuming carries on where it stopped. */
  const left = useRef({ chapter: 0, time: 0 });
  const lenis = useLenis();
  const leave = useCallback(() => setLeaving(true), []);
  const go = useCallback(
    (to: number) => (to > LAST_CHAPTER ? leave() : setChapter(Math.max(1, to))),
    [leave],
  );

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

  useEffect(() => files.current?.pause(paused || held), [paused, held]);

  // The arrow keys move through the chapters.
  useEffect(() => {
    if (chapter < 1) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(chapter + 1);
      else if (event.key === 'ArrowLeft') go(chapter - 1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [chapter, go]);

  // Chapters follow one another. After the last one the story clears by itself. A pause,
  // or the pointer resting in the box, keeps what is left of the chapter's time.
  useEffect(() => {
    if (!chapter || leaving) return;
    files.current?.seek(chapter);
    if (left.current.chapter !== chapter) {
      left.current = { chapter, time: chapter === LAST_CHAPTER ? HOLD_LAST : HOLD };
    }
    if (paused || held) return;
    let started = Date.now();
    const timer = window.setTimeout(() => go(chapter + 1), left.current.time);
    const hide = () => {
      // A tab in the background does not use up the story.
      if (document.hidden) {
        clearTimeout(timer);
        left.current.time = Math.max(600, left.current.time - (Date.now() - started));
        started = 0;
      }
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', hide);
      if (started) left.current.time = Math.max(600, left.current.time - (Date.now() - started));
    };
  }, [chapter, paused, held, leaving, go]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onDone, LEAVE);
    return () => clearTimeout(timer);
  }, [leaving, onDone]);

  const visuals = chapterVisuals();
  const now = Math.max(1, chapter);
  const item = s.chapters[now - 1];

  return (
    <section
      className={`story-intro${leaving ? ' is-leaving' : ''}${paused ? ' is-paused' : ''}`}
      aria-label={s.label}
      data-chapter={chapter}
    >
      <canvas ref={canvas} className="story-files" aria-hidden="true" />
      <div ref={area} className="story-area" aria-hidden="true" />

      {/* The pictures that go with each chapter, in the open space. */}
      {visuals.map((picture, i) =>
        picture ? (
          <div
            key={s.chapters[i].title}
            className={`story-visual chapter-${i + 1}${chapter === i + 1 ? ' is-active' : ''}`}
            aria-hidden="true"
          >
            {picture}
          </div>
        ) : null,
      )}

      <div
        className={`story-frame${chapter < 1 ? ' is-waiting' : ''}${held ? ' is-held' : ''}`}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div className="story-top">
          <span className="story-tag" aria-hidden="true">
            {String(now).padStart(2, '0')} / {String(LAST_CHAPTER).padStart(2, '0')}
          </span>
          <div className="story-controls">
            <button type="button" className="story-btn" aria-pressed={paused} onClick={() => setPaused(!paused)}>
              {paused ? s.resume : s.pause}
            </button>
            <button type="button" className="story-btn" onClick={leave}>
              {s.skip}
            </button>
          </div>
        </div>

        {/* A new key restarts the quiet fade for each chapter. */}
        <div key={chapter} className="story-step" aria-live="polite">
          <h2>{item.title}</h2>
          <p>{item.body}</p>
          {chapter === LAST_CHAPTER ? (
            <>
              <p className="cta-row">
                <PrimaryButton />
              </p>
              <p className="story-fine">{primaryAction().note}</p>
            </>
          ) : null}
        </div>

      </div>
    </section>
  );
}
