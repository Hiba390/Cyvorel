// Who is accountable, told by scrolling: the screen holds still while the names roll past
// and each says what it does. Without JavaScript, or with reduced motion, it is a list.
import { useEffect, useRef, useState } from 'react';
import { c } from '../../i18n.ts';
import { cn } from '../../lib/utils.ts';
import { StatusChip } from './parts.tsx';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function AboutRoles() {
  const track = useRef<HTMLElement>(null);
  const [film, setFilm] = useState(false);
  const who = c.how.who;

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setFilm(!query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!film || !el) return;
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.duty-row'));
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
      const target = clamp01(-box.top / span) * (rows.length - 1);
      reel =
        reel < 0 || Math.abs(target - reel) > 2
          ? target
          : reel + (target - reel) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - reel) < 0.001) reel = target;
      rows.forEach((row, i) => {
        const d = i - reel;
        row.style.setProperty('--d', d.toFixed(3));
        row.style.setProperty('--near', clamp01(1 - Math.abs(d)).toFixed(3));
        row.style.setProperty('--seen', clamp01((0.5 - Math.abs(d)) / 0.3).toFixed(3));
        row.toggleAttribute('data-on', Math.round(reel) === i);
      });
      if (reel !== target) schedule();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      rows.forEach((row) => row.removeAttribute('style'));
    };
  }, [film]);

  return (
    <section
      ref={track}
      className={cn('duty', film && 'is-film')}
      style={{ ['--count' as string]: who.length }}
      aria-labelledby="about-people-title"
    >
      <div className="duty-stage">
        <div className="duty-head">
          <h2 id="about-people-title">{c.about.peopleTitle}</h2>
          <p>{c.about.peopleIntro}</p>
        </div>
        <dl className="duty-list">
          {who.map((role) => (
            <div key={role.name} className="duty-row">
              <dt>{role.name}</dt>
              <dd>
                <p>{role.text}</p>
                {'status' in role && role.status ? (
                  <StatusChip id={role.status} withName={false} />
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
