// The home page told as one story. A single screen stays pinned while the reader scrolls:
// the 3D mark is the main character and ten work files move around it, chapter by chapter.
// Without JavaScript, or with reduced motion, the chapters are simply read one after another.
import { ArrowDown, Bot, Check, UserCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import fallbackSvg from '../../fallback.svg?raw';
import { c } from '../../i18n.ts';
import { coinState, markState } from '../../lib/coin-state.ts';
import { cn } from '../../lib/utils.ts';
import { areaIcons } from './area-icons.ts';
import { FileArt } from './file-art.tsx';
import { PrimaryButton, Time } from './parts.tsx';
import { SmartLink } from './smart-link.tsx';

// Twelve screens of scrolling: prologue, pile, home, the five areas together, one screen
// for each area, then the agent, the person and the return.
const CHAPTERS = 12;
const FILES = 10;
const AREAS = 5;
const FIRST_STOP = 4;
const LAST_STOP = FIRST_STOP + AREAS - 1;
/** The part of the story a screen belongs to: the area screens all belong to the third. */
const actOf = (screen: number) =>
  screen <= 3 ? screen : screen <= LAST_STOP ? 3 : screen - AREAS;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where one thing is: x from the middle and y from the top, as fractions of the screen. */
type Pose = { x: number; y: number; r: number; s: number; o: number };

// Hero: only a few small files drift at the sides, so the mark and the name lead.
// The others wait just out of sight for the first chapter.
const edges: [number, number, number][] = [
  [-0.36, 0.34, -12], [-0.5, 0.2, 8], [-0.43, 0.56, 7], [-0.5, 0.8, -9], [-0.5, 0.45, 14],
  [0.37, 0.3, 11], [0.5, 0.2, -7], [0.43, 0.54, -8], [0.5, 0.8, 10], [0.5, 0.45, -13],
];
// The pile: everything on top of everything.
const pile: [number, number, number][] = [
  [-0.2, 0.62, -24], [-0.09, 0.75, 17], [0.03, 0.6, -8], [0.15, 0.72, 26], [0.23, 0.61, -15],
  [-0.24, 0.8, 11], [-0.04, 0.68, 31], [0.09, 0.82, -22], [-0.13, 0.86, -4], [0.2, 0.85, 7],
];

/** The last chapter's circle: its middle and height as fractions of the screen. */
type Orbit = { y: number; ry: number; scale: number };

/** Fits the circle between the last chapter's button and the foot of the screen. */
function fitOrbit(clear: number, fileHeight: number, h: number): Orbit {
  // The far files are drawn at 0.62 of their size and the near ones at 1.04.
  const room = h - 10 - (clear + 20);
  const scale = Math.max(0.45, Math.min(1, room / (fileHeight * 0.83 + h * 0.22)));
  const top = clear + 20 + fileHeight * scale * 0.31;
  const bottom = h - 10 - fileHeight * scale * 0.52;
  return { y: (top + bottom) / 2 / h, ry: Math.max(0, bottom - top) / 2 / h, scale };
}

function filePose(
  chapter: number,
  i: number,
  turn: number,
  narrow: boolean,
  orbit: Orbit,
): Pose {
  const spread = narrow ? 1.12 : 1;
  switch (chapter) {
    case 0: {
      const shown = i % 5 === 0 || i % 5 === 2;
      return {
        x: edges[i][0] * spread,
        y: edges[i][1],
        r: edges[i][2],
        s: 0.78,
        o: shown ? (narrow ? 0.4 : 1) : 0,
      };
    }
    case 1:
      return { x: pile[i][0] * (narrow ? 1.5 : 1), y: pile[i][1], r: pile[i][2], s: 1.2, o: 1 };
    case 2:
      return { x: 0, y: 0.7, r: pile[i][2] * 4, s: 0.12, o: 0 };
    case 3:
      return { x: 0, y: 0.68, r: pile[i][2], s: 0.12, o: 0 };
    case 4:
    case 5:
      return { x: narrow ? 0 : -0.28, y: 0.72, r: pile[i][2], s: 0.2, o: 0 };
    default: {
      // The last chapter: the files circle the mark.
      const a = ((i / FILES) * 360 + turn) * (Math.PI / 180);
      const depth = (Math.sin(a) + 1) / 2;
      return {
        x: Math.cos(a) * (narrow ? 0.38 : 0.28),
        y: orbit.y + Math.sin(a) * orbit.ry,
        r: Math.cos(a) * 8,
        s: (0.62 + depth * 0.42) * orbit.scale,
        o: 0.4 + depth * 0.6,
      };
    }
  }
}

// The mark: x, y as above, and its size as a fraction of the screen height.
const mark: [number, number, number][] = [
  [0, 0.54, 0.58],
  [0, 0.72, 0.1],
  [0, 0.57, 0.56],
  [0, 0.68, 0.19],
  // One area at a time: the mark fades out where it stood, in the middle of the coins, and
  // comes back where the record needs it.
  [0, 0.68, 0.19],
  ...Array.from({ length: AREAS - 1 }, (): [number, number, number] => [-0.27, 0.7, 0.2]),
  [-0.27, 0.7, 0.36],
  [-0.27, 0.7, 0.36],
  [0, 0.7, 0.26],
];

// Where the coins stand, in camera steps (right and down are positive). From the first the
// camera travels up and right, then down and right, down and left, and up and left.
// The last step is longer, so the fifth coin does not stand where the first one is.
const stands: [number, number][] = [[0, 0], [1, -1], [2, 0], [1, 1], [-0.7, -0.7]];

/**
 * The five coins. They circle where the mark was, then a camera moves among them: it
 * pulls back from one, travels to the next and pushes in again, all with the scroll.
 * `focus` is the coin the camera is on (2.5 is half-way from the third to the fourth).
 * Written to `coinState`.
 */
function placeCoins(
  at: number,
  focus: number,
  time: number,
  w: number,
  h: number,
  narrow: boolean,
  dir: number,
) {
  const out = smooth(2.35, 3, at);
  const tour = smooth(3.05, 3.95, at);
  const shown = smooth(2.35, 2.7, at) * (1 - smooth(LAST_STOP + 0.05, LAST_STOP + 0.45, at));
  const big = narrow ? Math.min(h * 0.34, w * 0.74) : Math.min(h * 0.6, w * 0.38);
  // The shot is framed on one side of a wide screen, and the words take the other.
  const centreX = narrow ? 0 : -0.22 * w;
  const centreY = (narrow ? 0.36 : 0.52) * h;
  // Between two coins the camera is further off.
  const part = focus - Math.floor(focus);
  const zoom = 1 - 0.4 * Math.sin(Math.PI * part);
  const reach = 0.45 + 0.55 * zoom;
  const gapX = w * (narrow ? 0.72 : 0.4) * reach;
  const gapY = h * 0.62 * reach;
  const here = stands[Math.floor(focus)];
  const next = stands[Math.min(AREAS - 1, Math.floor(focus) + 1)];
  const camera = [lerp(here[0], next[0], part), lerp(here[1], next[1], part)];

  coinState.forEach((coin, i) => {
    const a = (i / AREAS) * Math.PI * 2 + time * 0.22;
    const orbit = {
      x: Math.cos(a) * w * (narrow ? 0.36 : 0.27),
      y: (0.68 + Math.sin(a) * (narrow ? 0.13 : 0.15)) * h,
      size: (narrow ? w * 0.16 : h * 0.13) * (1 + Math.sin(a) * 0.14),
    };
    const d = i - focus;
    const near = Math.min(1, Math.abs(d));
    const sideways = stands[i][0] - camera[0];
    const framed = {
      x: centreX + sideways * gapX,
      y: centreY + (stands[i][1] - camera[1]) * gapY,
      size: big * zoom * lerp(1.05, 0.52, near),
    };
    coin.x = w / 2 + lerp(orbit.x, framed.x, tour) * out * dir;
    coin.y = lerp(0.68 * h, lerp(orbit.y, framed.y, tour), out);
    coin.size = lerp(orbit.size, framed.size, tour) * lerp(0.3, 1, out);
    coin.depth = lerp(Math.sin(a) * 1.6, 1.2 * (1 - near), tour) * out;
    // Like faces in a shot, the ones to the side are turned towards the middle.
    coin.turn = -Math.max(-1, Math.min(1, sideways)) * 0.7 * tour * dir;
    coin.blur = near * tour;
    coin.opacity = shown * lerp(1, (1 - 0.45 * near) * (1 - smooth(1.3, 1.9, Math.abs(d))), tour);
  });
  return { named: smooth(2.7, 3, at) * (1 - smooth(3.05, 3.35, at)), shown };
}

export function Story() {
  const { story, hero } = c;
  const record = c.exampleRecords[1];
  const trackRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const filesRef = useRef<HTMLUListElement>(null);
  const areasRef = useRef<HTMLUListElement>(null);
  const flatRef = useRef<HTMLDivElement>(null);
  const lastLinkRef = useRef<HTMLParagraphElement>(null);
  const [chapter, setChapter] = useState(0);
  const [film, setFilm] = useState(false);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setFilm(!query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const slot = markRef.current;
    const sky = document.getElementById('story-sky');
    const list = filesRef.current;
    const areas = areasRef.current;
    const flat = flatRef.current;
    if (!film || !track || !slot || !sky || !list || !areas || !flat) return;
    const files = Array.from(list.children) as HTMLElement[];
    const names = Array.from(areas.children) as HTMLElement[];
    const discs = Array.from(flat.children) as HTMLElement[];
    let raf = 0;
    const sections = Array.from(track.querySelectorAll<HTMLElement>('.story-chapter'));
    // Where the film is, in chapters. It glides after the scroll, so that the jumps of a
    // mouse wheel play out as movement.
    let reel = -1;
    let last = performance.now();

    const paint = () => {
      raf = 0;
      const w = track.clientWidth;
      const h = innerHeight;
      const narrow = w < 760;
      const span = Math.max(1, track.offsetHeight - h);
      const box = track.getBoundingClientRect();
      const target = clamp01(-box.top / span) * (CHAPTERS - 1);
      const time = performance.now();
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      // A jump to somewhere far off is not played through.
      reel =
        reel < 0 || Math.abs(target - reel) > 2
          ? target
          : reel + (target - reel) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - reel) < 0.001) reel = target;
      const u = reel;
      // Something moves from the first touch of the scroll, with only a short rest on each
      // chapter.
      const from = Math.min(CHAPTERS - 2, Math.floor(u));
      const x = clamp01((u - from - 0.05) / 0.9);
      const t = lerp(x, x * x * (3 - 2 * x), 0.6);
      const at = from + t;
      if (target > 0.05) track.setAttribute('data-moved', '');
      const turn = u * 70;
      const act = actOf(from);
      const nextAct = actOf(from + 1);
      const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
      const link = lastLinkRef.current!;
      const orbit = fitOrbit(link.offsetTop + link.offsetHeight, files[0].offsetHeight, h);

      files.forEach((file, i) => {
        // Files set off one after another.
        const k = smooth(i * 0.025, 0.775 + i * 0.025, t);
        const a = filePose(act, i, turn, narrow, orbit);
        const b = filePose(nextAct, i, turn, narrow, orbit);
        const x = lerp(a.x, b.x, k) * w * dir;
        const y = lerp(a.y, b.y, k) * h;
        file.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${lerp(a.r, b.r, k).toFixed(2)}deg) scale(${lerp(a.s, b.s, k).toFixed(3)})`;
        file.style.opacity = lerp(a.o, b.o, k).toFixed(3);
        file.style.zIndex = String(Math.round(lerp(a.s, b.s, k) * 10) + (i % 2));
      });

      const [ax, ay, as] = mark[from];
      // In the last chapter the mark sits in the middle of the circle.
      const [bx, by, bs] =
        from + 1 === CHAPTERS - 1
          ? [0, orbit.y, Math.min(0.26, orbit.ry * 1.9)]
          : mark[from + 1];
      // On a narrow screen the mark stays in the middle, above the record.
      const mx = narrow ? 0 : lerp(ax, bx, t) * w * dir;
      const record = narrow ? Math.max(0, 1 - Math.abs(at - (LAST_STOP + 1.5)) / 1.5) : 0;
      const size = Math.min(lerp(as, bs, t) * h, w * 0.8) * (1 - record * 0.7);
      slot.style.width = slot.style.height = `${size.toFixed(1)}px`;
      // On a narrow screen it also rises clear of the words in the prologue.
      const lift = narrow ? Math.max(0, 1 - at) * 0.17 : 0;
      slot.style.transform = `translate(-50%, -50%) translate(${mx.toFixed(1)}px, ${((lerp(lerp(ay, by, t), 0.47, record) - lift) * h).toFixed(1)}px)`;
      // The mark stays in the middle while the coins circle it, and is put away when the
      // camera goes to the coins one by one.
      markState.hidden = smooth(3.05, 3.45, at) * (1 - smooth(LAST_STOP + 0.35, LAST_STOP + 0.85, at));
      slot.style.opacity = (1 - markState.hidden).toFixed(3);

      // The coins and their names.
      const now = Math.round(at);
      const focus = Math.max(0, Math.min(AREAS - 1, at - FIRST_STOP));
      const { named, shown } = placeCoins(at, focus, time / 1000, w, h, narrow, dir);

      // The words come and go with the scroll too, each line a little behind the one above.
      sections.forEach((section, i) => {
        const d = i - at;
        const seen = 1 - smooth(0.2, 0.5, Math.abs(d));
        section.style.opacity = seen.toFixed(3);
        section.style.visibility = seen > 0.005 ? 'visible' : 'hidden';
        // The names of the areas are placed from the screen's corner: that one stays put.
        const still = section.dataset.layout === 'areas';
        section.style.transform = 'none';
        section.style.setProperty('--d', still ? '0' : d.toFixed(3));
        // The highlighter is drawn and the stamp comes down as the record arrives.
        section.style.setProperty('--mark', smooth(-0.4, 0, -Math.abs(d)).toFixed(3));
        section.style.setProperty('--stamp', smooth(-0.3, -0.02, -Math.abs(d)).toFixed(3));
      });
      coinState.forEach((coin, i) => {
        const name = names[i];
        name.style.transform = `translate(-50%, 0) translate(${coin.x.toFixed(1)}px, ${(coin.y + coin.size / 2 + 8).toFixed(1)}px)`;
        name.style.opacity = named.toFixed(3);
        name.style.pointerEvents = named > 0.6 ? 'auto' : 'none';
        // Behind the mark a name goes above its coin, so it does not lie across the mark.
        const link = name.firstElementChild as HTMLElement;
        link.style.translate =
          coin.y < h * 0.66 ? `0 calc(-100% - ${(coin.size + 16).toFixed(0)}px)` : '0 0';
        const disc = discs[i];
        disc.style.width = disc.style.height = `${coin.size.toFixed(1)}px`;
        disc.style.transform = `translate(-50%, -50%) translate(${coin.x.toFixed(1)}px, ${coin.y.toFixed(1)}px)`;
        disc.style.opacity = coin.opacity.toFixed(3);
        disc.style.zIndex = coin.blur < 0.5 ? '2' : '1';
      });

      // The backdrop leaves with the story.
      sky.style.visibility = box.bottom > 1 ? 'visible' : 'hidden';
      sky.style.opacity = clamp01((box.bottom - h * 0.55) / (h * 0.45)).toFixed(3);
      // The top bar stays bare while the story fills the screen.
      track.toggleAttribute('data-here', box.bottom > h * 0.5);
      // The huge word behind the mark: the name first, then the chapter's number.
      // On an area's screen it is the area's name, along the foot.
      const word = sky.firstElementChild as HTMLElement;
      const area = c.solutions.items[now - FIRST_STOP]?.title.split(/[,،]/)[0];
      const nameOf = (n: number) =>
        c.solutions.items[n - FIRST_STOP]?.title.split(/[,،]/)[0] ??
        (n === 0 ? c.brand.name : `0${actOf(n)}`);
      const label = nameOf(now);
      // It fades out and in only where it is about to change.
      const changes = nameOf(at > now ? now + 1 : Math.max(0, now - 1)) !== label;
      word.style.opacity = (changes ? 1 - smooth(0.2, 0.5, Math.abs(at - now)) : 1).toFixed(3);
      word.style.translate = changes ? `0 ${((now - at) * 12).toFixed(1)}%` : '0 0';
      if (word.textContent !== label) {
        word.textContent = label;
        word.dataset.number = String(now > 0 && !area);
        word.dataset.area = String(!!area);
        word.style.setProperty('--letters', String(label.length));
      }
      setChapter(now);
      // Carry on while the film is catching up, and while the coins are turning.
      if (reel !== target || (shown > 0.001 && box.bottom > 0)) schedule();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    sky.style.display = 'block';
    paint();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      coinState.forEach((coin) => (coin.opacity = 0));
      markState.hidden = 0;
      slot.style.opacity = '';
      sections.forEach((section) => section.removeAttribute('style'));
      track.removeAttribute('data-moved');
      names.forEach((name) => {
        name.removeAttribute('style');
        name.firstElementChild?.removeAttribute('style');
      });
      sky.removeAttribute('style');
      track.removeAttribute('data-here');
    };
  }, [film]);

  const chapterProps = (i: number) => ({
    className: cn('story-chapter', i === chapter && 'is-on'),
    // Only the chapter on screen can be reached by keyboard and screen reader.
    inert: film && i !== chapter,
  });
  const heading = (i: number) => (
    <>
      <p className="story-kicker">{story.chapters[i].kicker}</p>
      <h2>{story.chapters[i].title}</h2>
      <p className="story-text">{story.chapters[i].text}</p>
    </>
  );

  return (
    <div ref={trackRef} className={cn('story', film && 'is-film')}>
      <span id="solutions" className="story-anchor" style={{ ['--at' as string]: 3 }} />
      <span id="how" className="story-anchor" style={{ ['--at' as string]: LAST_STOP + 1 }} />

      <div className="story-stage">
        <div ref={markRef} className="story-mark" data-orb="cinema" data-orb-interactive>
          <div
            className="fallback-art"
            role="img"
            aria-label={hero.artAlt}
            dangerouslySetInnerHTML={{ __html: fallbackSvg }}
          />
        </div>

        <ul ref={filesRef} className="story-files" aria-hidden="true">
          {story.files.map((name, i) => (
            <li key={name} className="story-file">
              <FileArt index={i} name={name} />
            </li>
          ))}
        </ul>

        <section id="hero" {...chapterProps(0)} aria-labelledby="hero-title" data-scene="hero">
          <div className="story-lead">
            <p className="story-kicker">{hero.category}</p>
            <h1 id="hero-title">
              {hero.title.slice(0, -hero.titleAccent.length)}
              <span>{hero.titleAccent}</span>
            </h1>
          </div>
          <div className="story-aside">
            <p className="story-text">{hero.support}</p>
            <p className="cta-row">
              <PrimaryButton />
              <SmartLink href="#how-it-works" className="story-more">
                {c.secondaryAction.label}
              </SmartLink>
            </p>
          </div>
        </section>

        <section {...chapterProps(1)}>{heading(1)}</section>
        <section {...chapterProps(2)} data-layout="split">
          {heading(2)}
        </section>

        <section {...chapterProps(3)} data-layout="areas">
          {heading(3)}
          <ul ref={areasRef} className="story-areas">
            {c.solutions.items.map((item) => (
              <li key={item.key}>
                <SmartLink href={item.href}>{item.title.split(/[,،]/)[0]}</SmartLink>
              </li>
            ))}
          </ul>
        </section>

        {c.solutions.items.map((item, i) => (
          <section
            key={item.key}
            {...chapterProps(FIRST_STOP + i)}
            className={cn(chapterProps(FIRST_STOP + i).className, 'story-stop')}
          >
            <h2>{item.title}</h2>
            <p className="story-text">{item.example}</p>
            <p className="cta-row">
              <SmartLink href={item.href} className="story-more">
                {item.link}
              </SmartLink>
            </p>
          </section>
        ))}

        {/* Plain discs, for when the 3D layer cannot run. */}
        <div ref={flatRef} className="story-discs" aria-hidden="true">
          {c.solutions.items.map((item) => {
            const Icon = areaIcons[item.key];
            return (
              <span key={item.key}>
                <Icon />
              </span>
            );
          })}
        </div>

        {[4, 5].map((act) => (
          <section key={act} {...chapterProps(act + AREAS)}>
            {heading(act)}
            <figure className={cn('story-doc', act === 5 && 'is-decided')}>
              <span className="doc-tab">{c.ui.sample}</span>
              <figcaption>{record.heading}</figcaption>
              <ol className="doc-log">
                <li>
                  <span className="doc-margin">
                    <Time iso={record.steps[0].date!} />
                  </span>
                  <small>{c.example.stages[0].name}</small>
                  <p>{record.steps[0].title}</p>
                </li>
                <li className="is-found">
                  <span className="doc-margin">
                    <Bot size={18} aria-hidden="true" />
                  </span>
                  <small>{c.roles.agent}</small>
                  <p>
                    <mark>{record.steps[1].title}</mark>
                  </p>
                </li>
                {act === 5 ? (
                  <li>
                    <span className="doc-margin">
                      <UserCheck size={18} aria-hidden="true" />
                    </span>
                    <small>{c.roles.person}</small>
                    <p>{record.steps[2].title}</p>
                  </li>
                ) : null}
              </ol>
              {act === 5 ? (
                <>
                  <dl className="doc-sign">
                    <div>
                      <dt>{c.example.ownerLabel}</dt>
                      <dd className="doc-name">{record.steps[3].owner}</dd>
                    </div>
                    <div>
                      <dt>{c.example.dueLabel}</dt>
                      <dd>
                        <Time iso={record.steps[3].due!} />
                      </dd>
                    </div>
                  </dl>
                  <span className="doc-stamp" aria-hidden="true">
                    <Check size={22} />
                    <Time iso={record.steps[2].date!} />
                  </span>
                </>
              ) : null}
            </figure>
          </section>
        ))}

        <section {...chapterProps(6 + AREAS)}>
          {heading(6)}
          <p className="story-next">
            {record.steps[4].title}: <Time iso={record.steps[4].date!} />
          </p>
          <p ref={lastLinkRef} className="cta-row">
            <SmartLink href="/how-it-works/" className="story-more">
              {c.pages['/how-it-works/'].heading}
            </SmartLink>
          </p>
        </section>

        <ol className="story-progress" aria-hidden="true">
          {story.chapters.map((item, i) => (
            <li key={item.kicker} className={cn(i === actOf(chapter) && 'is-on')} />
          ))}
        </ol>
        <p className={cn('story-hint', chapter < 3 && 'is-on')} aria-hidden="true">
          <ArrowDown size={13} />
          {c.ui.scrollExplore}
        </p>
      </div>
    </div>
  );
}
