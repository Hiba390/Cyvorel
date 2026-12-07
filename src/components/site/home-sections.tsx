// The visual sections of the home page. Each one turns a few facts from copy.ts into
// something to look at and touch, rather than something to read in full.
import {
  ArrowDown,
  ArrowUpRight,
  Bot,
  ClipboardCheck,
  Crosshair,
  FileCheck2,
  Files,
  Gauge,
  ScanSearch,
  CalendarClock,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { useCallback, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { LAUNCH_MODE } from '../../config.ts';
import { c } from '../../i18n.ts';
import fallbackSvg from '../../fallback.svg?raw';
import { cn } from '../../lib/utils.ts';
import { ButtonLink } from '../ui/button.tsx';
import { areaIcons } from './area-icons.ts';
import { AS_OF } from '../../data/status.ts';
import { PrimaryButton, StatusChip, Time } from './parts.tsx';
import { Reveal } from './reveal.tsx';
import { SmartLink } from './smart-link.tsx';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Tells the 3D orb which area (or none) the reader is pointing at. */
const focusOrb = (index: number) =>
  dispatchEvent(new CustomEvent('cy-focus', { detail: { index } }));

/** Tilts an element towards the pointer. Touch and keyboard users get a still element. */
function useTilt<T extends HTMLElement>(strength = 8) {
  const ref = useRef<T>(null);
  const move = useCallback(
    (event: PointerEvent<T>) => {
      const el = ref.current;
      if (!el || event.pointerType !== 'mouse' || reducedMotion()) return;
      const box = el.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width - 0.5;
      const py = (event.clientY - box.top) / box.height - 0.5;
      el.style.setProperty('--rx', `${(-py * strength).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(px * strength).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
    },
    [strength],
  );
  const leave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }, []);
  return { ref, onPointerMove: move, onPointerLeave: leave };
}

/* ---------------------------------------------------------------------------
 * Hero: three floating glass notes around the orb. They repeat the one idea of the
 * page, agents prepare and people decide, as pictures rather than paragraphs.
 * ------------------------------------------------------------------------- */
export function HeroNotes() {
  const stages = c.example.stages;
  return (
    <div className="hero-notes" aria-hidden="true">
      <span className="float-note note-a">
        <Bot size={15} />
        <b>{stages[1].name}</b>
        <small>{c.roles.agent}</small>
      </span>
      <span className="float-note note-b">
        <UserCheck size={15} />
        <b>{stages[2].name}</b>
        <small>{c.roles.person}</small>
      </span>
      <span className="float-note note-c">
        <CalendarClock size={15} />
        <b>{stages[4].name}</b>
        <small>{c.example.dueLabel}</small>
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Five areas as tilting tiles. Pointing at one lights its node in the orb.
 * ------------------------------------------------------------------------- */
function AreaTile({ index }: { index: number }) {
  const area = c.solutions.items[index];
  const Icon = areaIcons[area.key];
  const tilt = useTilt<HTMLAnchorElement>(10);
  return (
    <Reveal as="li">
      <SmartLink
        href={area.href}
        className="tile tilt"
        data-area={area.key}
        onPointerEnter={() => focusOrb(index)}
        onPointerLeave={() => {
          tilt.onPointerLeave();
          focusOrb(-1);
        }}
        onFocus={() => focusOrb(index)}
        onBlur={() => focusOrb(-1)}
        onPointerMove={tilt.onPointerMove}
        ref={tilt.ref}
      >
        <span className="tile-icon">
          <Icon size={24} aria-hidden="true" />
        </span>
        <span className="tile-text">
          <strong>{area.title}</strong>
          <span>{area.short}</span>
        </span>
        <ArrowUpRight className="tile-arrow" size={18} aria-hidden="true" />
      </SmartLink>
    </Reveal>
  );
}

export function AreaTiles() {
  return (
    <ul className="tiles">
      {c.solutions.items.map((item, i) => (
        <AreaTile key={item.key} index={i} />
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------------------
 * Pinned scroll-cinema opening:
 * Act 1: Centered Cyvorel 3D logo (interactive Sketchfab orbit)
 * Act 2: Hero section ("Know what needs attention and who owns the next step.")
 * Act 3: Center logo splits into the 5 solution file cards on scroll
 * ------------------------------------------------------------------------- */
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothBand = (p: number, a: number, b: number) => {
  const t = clamp01((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function CinemaStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const [activeFile, setActiveFile] = useState(-1);
  const [act, setAct] = useState<'intro' | 'hero' | 'cluster'>('intro');

  useLayoutEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const orb = orbRef.current;
    if (!track || !sticky || !orb) return;

    const desktop = matchMedia('(min-width: 62rem)');
    const clearStyles = () => {
      for (const prop of ['--intro-o', '--intro-s', '--hero-o', '--hero-y', '--cluster-o', '--split', '--fall', '--tgx', '--tgy']) {
        sticky.style.removeProperty(prop);
      }
      orb.style.removeProperty('transform');
      orb.style.removeProperty('width');
      orb.style.removeProperty('height');
      dispatchEvent(new CustomEvent('cy-split', { detail: { split: 0 } }));
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      if (!desktop.matches || reducedMotion()) {
        clearStyles();
        setAct('cluster');
        return;
      }

      const span = Math.max(1, track.offsetHeight - innerHeight);
      const pAll = clamp01(-track.getBoundingClientRect().top / span);
      // The first four fifths play the opening and the split; the last part lets the five
      // area cards fall towards the ring of steps below.
      const p = clamp01(pAll / 0.8);
      const fall = smoothBand(pAll, 0.74, 0.97);

      const introFade = smoothBand(p, 0.1, 0.24);
      const introO = 1 - introFade;
      const introS = 1 - 0.04 * introFade;

      const heroIn = smoothBand(p, 0.18, 0.34);
      const heroOut = smoothBand(p, 0.52, 0.66);
      const heroO = heroIn * (1 - heroOut);
      const heroY = (1 - heroIn) * 30 - heroOut * 28;

      const clusterO = smoothBand(p, 0.62, 0.74);
      const split = smoothBand(p, 0.68, 0.9);

      sticky.style.setProperty('--intro-o', introO.toFixed(4));
      sticky.style.setProperty('--intro-s', introS.toFixed(4));
      sticky.style.setProperty('--hero-o', heroO.toFixed(4));
      sticky.style.setProperty('--hero-y', `${heroY.toFixed(1)}px`);
      sticky.style.setProperty('--cluster-o', clusterO.toFixed(4));
      sticky.style.setProperty('--split', split.toFixed(4));
      sticky.style.setProperty('--fall', fall.toFixed(4));
      // Where the cards land: the logo's spot in the middle of the ring of steps below,
      // measured from the middle of the card cluster.
      const stageBox = sticky.querySelector('.cluster-stage')?.getBoundingClientRect();
      const ringBox = document.querySelector('[data-orb="loop"]')?.getBoundingClientRect();
      if (stageBox) {
        const tx = ringBox ? ringBox.left + ringBox.width / 2 - (stageBox.left + stageBox.width / 2) : 0;
        const ty = ringBox ? ringBox.top + ringBox.height / 2 - (stageBox.top + stageBox.height / 2) : innerHeight;
        sticky.style.setProperty('--tgx', `${tx.toFixed(1)}px`);
        sticky.style.setProperty('--tgy', `${ty.toFixed(1)}px`);
      }
      dispatchEvent(new CustomEvent('cy-split', { detail: { split } }));

      // Move and size the 3D orb smoothly across Act 1 (center) -> Act 2 (hero right) -> Act 3 (cluster center).
      const t12 = smoothBand(p, 0.12, 0.34);
      const t23 = smoothBand(p, 0.54, 0.72);
      const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
      const vw = innerWidth;
      const heroX = Math.min(vw * 0.23, 320) * dir;
      const s1 = Math.min(vw * 0.48, 520);
      const s2 = Math.min(vw * 0.42, 460);
      const s3 = Math.min(vw * 0.22, 235);

      const x = lerp(lerp(0, heroX, t12), 0, t23);
      const y = lerp(lerp(-22, 6, t12), 46, t23);
      const size = lerp(lerp(s1, s2, t12), s3, t23);

      orb.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px))`;
      orb.style.width = `${size.toFixed(1)}px`;
      orb.style.height = `${size.toFixed(1)}px`;

      setAct(p < 0.24 ? 'intro' : p < 0.63 ? 'hero' : 'cluster');
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    desktop.addEventListener('change', schedule);

    // Clicking #intro / #hero / #solutions jumps cleanly to that act inside the pinned track.
    const jumpToAct = (hash: string, smooth = true) => {
      if (!desktop.matches || reducedMotion()) return false;
      const ratio = hash === '#intro' ? 0 : hash === '#hero' ? 0.34 : hash === '#solutions' ? 0.7 : -1;
      if (ratio < 0) return false;
      const span = Math.max(1, track.offsetHeight - innerHeight);
      const top = track.getBoundingClientRect().top + scrollY + span * ratio;
      scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
      return true;
    };
    const onAnchorClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="#"]');
      if (!link) return;
      const url = new URL(link.href, location.href);
      if (url.pathname === location.pathname && jumpToAct(url.hash, true)) {
        event.preventDefault();
        history.replaceState(null, '', url.hash);
      }
    };
    if (location.hash) jumpToAct(location.hash, false);
    document.addEventListener('click', onAnchorClick);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      desktop.removeEventListener('change', schedule);
      document.removeEventListener('click', onAnchorClick);
    };
  }, []);

  const h = c.hero;

  return (
    <div ref={trackRef} className="cinema-track">
      <div ref={stickyRef} className="cinema-sticky">
        {/* Shared interactive 3D Cyvorel logo stage: glides across Acts 1 -> 2 -> 3 */}
        <div
          ref={orbRef}
          className="cinema-orb-anchor"
          data-orb="cinema"
          data-orb-interactive
        >
          <div
            className="fallback-art"
            role="img"
            aria-label={h.artAlt}
            dangerouslySetInnerHTML={{ __html: fallbackSvg }}
          />
        </div>

        {/* Act 1: Opening Cyvorel 3D logo */}
        <section
          id="intro"
          className="cinema-act cinema-act-intro"
          data-active={act === 'intro'}
          aria-label={c.brand.name}
        >
          <div className="wrap intro-footer">
            <a className="intro-scroll" href="#hero">
              <span>{c.ui.scrollExplore}</span>
              <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Act 2: Hero section */}
        <section
          id="hero"
          className="cinema-act cinema-act-hero hero"
          data-active={act === 'hero'}
          aria-labelledby="hero-title"
          data-scene="hero"
        >
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">{h.category}</p>
              <h1 id="hero-title">
                {h.title.slice(0, -h.titleAccent.length)}
                <span>{h.titleAccent}</span>
              </h1>
              <p className="lead">{h.support}</p>
              <p className="cta-row">
                <PrimaryButton />
                {LAUNCH_MODE === 'explore' ? null : (
                  <ButtonLink variant="secondary" href={c.secondaryAction.href}>
                    {c.secondaryAction.label}
                  </ButtonLink>
                )}
              </p>
            </div>
            <div className="hero-art-spacer" aria-hidden="true" />
          </div>
        </section>

        {/* Act 3: Center logo splits into the 5 solution file cards */}
        <section
          id="solutions"
          className="cinema-act cinema-act-cluster band-cluster"
          data-active={act === 'cluster'}
          aria-labelledby="solutions-title"
          data-scene="solutions"
        >
          <div className="wrap cluster-wrap">
            <div className="band-head center cluster-head">
              <h2 id="solutions-title">{c.solutions.title}</h2>
              <p>{c.solutions.intro}</p>
            </div>

            <div className="cluster-stage" data-split="open">
              <div className="cluster-hub-spacer" aria-hidden="true" />

              <ul className="cluster-files">
                {c.solutions.items.map((item, i) => {
                  const Icon = areaIcons[item.key];
                  return (
                    <li
                      key={item.key}
                      className={cn('cluster-file-slot', `slot-${i}`, activeFile === i && 'is-active')}
                      data-area={item.key}
                    >
                      <SmartLink
                        href={item.href}
                        className="cluster-file"
                        data-area={item.key}
                        onPointerEnter={() => {
                          setActiveFile(i);
                          focusOrb(i);
                        }}
                        onPointerLeave={() => {
                          setActiveFile(-1);
                          focusOrb(-1);
                        }}
                        onFocus={() => {
                          setActiveFile(i);
                          focusOrb(i);
                        }}
                        onBlur={() => {
                          setActiveFile(-1);
                          focusOrb(-1);
                        }}
                      >
                        <span className="file-tab" aria-hidden="true">
                          <span className="file-num">{String(i + 1).padStart(2, '0')}</span>
                          <span className="file-dots">
                            <i />
                            <i />
                          </span>
                        </span>
                        <span className="file-head">
                          <span className="tile-icon">
                            <Icon size={20} aria-hidden="true" />
                          </span>
                          <strong>{item.title.split(',')[0]}</strong>
                          <ArrowUpRight className="tile-arrow" size={16} aria-hidden="true" />
                        </span>
                        <span className="file-desc">{item.short}</span>
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * The six steps as a ring. The section is pinned to one screen; scrolling turns the
 * ring like scrubbing a video, in either direction. After the sixth step comes the first.
 * ------------------------------------------------------------------------- */
const stepIcons: LucideIcon[] = [Crosshair, Files, ScanSearch, ClipboardCheck, FileCheck2, Gauge];

const stepKind = (roles: readonly string[]) =>
  roles.length > 1 ? 'is-shared' : roles[0] === 'agent' ? 'is-agent' : 'is-person';

/** The inside of one step card, used by the card on the ring and by its enlarged copy. */
function StepCardBody({ step: s, index: i }: { step: (typeof c.how.steps)[number]; index: number }) {
  const Icon = stepIcons[i];
  return (
    <>
        <div className="ring-main">
          <div className="ring-top">
            <span className="ring-icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <h3>{s.title}</h3>
            <span className="ring-num">{String(i + 1).padStart(2, '0')}</span>
          </div>
          <p>{s.body}</p>
          {s.statuses.length ? (
            <p className="loop-status">
              {s.statuses.map((key) => (
                <StatusChip key={key} id={key} withName={false} showDate={false} />
              ))}
              {/* One shared date, so a card with several statuses stays tidy. */}
              <span className="as-of">
                {c.ui.asOf} <Time iso={AS_OF} />
              </span>
            </p>
          ) : null}
        </div>
        <ul className="ring-who">
          {[...s.roles].sort((x, y) => (x === 'agent' ? -1 : 1) - (y === 'agent' ? -1 : 1)).map((role) => (
            <li key={role} className={`who-${role}`}>
              <span className="who-badge">
                {role === 'agent' ? (
                  <Bot size={16} aria-hidden="true" />
                ) : (
                  <UserCheck size={16} aria-hidden="true" />
                )}
              </span>
              {c.roles[role]}
            </li>
          ))}
        </ul>
    </>
  );
}

export function LoopRing() {
  const { how } = c;
  const count = how.steps.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const ring = ringRef.current;
    if (!track || !ring) return;
    const cards = Array.from(ring.querySelectorAll<HTMLElement>('[data-card]'));
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const slice = 360 / count;
    let target = 0;
    let shown = 0;
    let raf = 0;

    const paint = () => {
      ring.style.setProperty('--theta', `${(-shown).toFixed(2)}deg`);
      cards.forEach((card, i) => {
        // Angle between this card and the front of the ring, in degrees (0 to 180).
        const d = Math.abs((((shown - i * slice) % 360) + 540) % 360 - 180);
        const cos = Math.cos((d * Math.PI) / 180);
        const back = cos < 0;
        // Cards on the far side of the ring are turned to face you, small and faded.
        card.style.setProperty('--flip', back ? '1' : '0');
        // Where this card sits around the ring, so a pointed-at card can be turned square to you.
        card.style.setProperty('--ang', `${(((i * slice - shown) % 360 + 540) % 360 - 180).toFixed(2)}deg`);
        card.style.opacity = (back ? 0.1 + 0.16 * -cos : 0.22 + 0.78 * cos * cos).toFixed(3);
        card.style.filter = back ? `blur(${(1.5 + -cos * 1.5).toFixed(2)}px)` : 'none';
        card.style.zIndex = String(Math.round((cos + 1) * 10));
        card.style.pointerEvents = d < 25 ? 'auto' : 'none';
      });
      setActive((((Math.round(shown / slice) % count) + count) % count));
    };
    const tick = () => {
      raf = 0;
      const diff = target - shown;
      if (Math.abs(diff) < 0.05) {
        shown = target;
      } else {
        shown += diff * 0.14;
        raf = requestAnimationFrame(tick);
      }
      paint();
    };
    const read = () => {
      if (mq.matches) {
        setStill(true);
        return;
      }
      setStill(false);
      const span = Math.max(1, track.offsetHeight - innerHeight);
      const p = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / span));
      // The ring waits a moment at the start so the logo can finish forming first.
      target = Math.max(0, (p - 0.08) / 0.92) * 360;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    read();
    shown = target;
    paint();
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', read, { passive: true });
    mq.addEventListener('change', read);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      removeEventListener('scroll', read);
      removeEventListener('resize', read);
      mq.removeEventListener('change', read);
    };
  }, [count]);

  return (
    <div ref={trackRef} className={cn('ring-track', still && 'is-still')}>
      <div className="ring-sticky">
        <div className="band-head center ring-head">
          <h2 id="how-title">{how.title}</h2>
          <p>{how.intro}</p>
        </div>

        <div className="ring-stage">
          {/* The 3D Cyvorel logo glides here and sits in the middle of the ring. */}
          <div className="ring-orb" data-orb="loop" aria-hidden="true" />
          <ol ref={ringRef} className="ring" style={{ ['--count' as string]: count }}>
            {how.steps.map((s, i) => {
              const kind = stepKind(s.roles);
              return (
                <li
                  key={s.title}
                  data-card
                  className={cn('ring-card', kind, i === active && 'is-front')}
                  style={{ ['--i' as string]: i }}
                  aria-current={i === active ? 'step' : undefined}
                >
                  <StepCardBody step={s} index={i} />
                </li>
              );
            })}
          </ol>
        </div>

        <p className="legend">
          <span className="legend-item is-agent">{how.legendAgent}</span>
          <span className="legend-item is-person">{how.legendPerson}</span>
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Advice: three people-led services as compact cards.
 * ------------------------------------------------------------------------- */
export function AdviceCards() {
  const { advice } = c;
  return (
    <ul className="advice-cards">
      {advice.services.map((service) => (
        <Reveal as="li" key={service.title} className="advice-card">
          <h3>{service.title}</h3>
          <p>{service.expanded}</p>
          <StatusChip id={service.status} withName={false} />
        </Reveal>
      ))}
    </ul>
  );
}
