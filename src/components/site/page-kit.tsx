// Pieces shared by the inner pages: the crumb back home, who is accountable, and the
// closing next step.
import { Eye, PenLine, Stamp } from 'lucide-react';
import { useEffect, useState } from 'react';
import type * as en from '../../copy.ts';
import { c } from '../../i18n.ts';
import { ButtonLink } from '../ui/button.tsx';
import { PrimaryButton, primaryAction } from './parts.tsx';
import { Reveal } from './reveal.tsx';
import { SmartLink } from './smart-link.tsx';

/** True when the page may move: JavaScript is running and motion is welcome. */
export function useFilm() {
  const [film, setFilm] = useState(false);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setFilm(!query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);
  return film;
}

export function HomeCrumb() {
  return (
    <p className="crumbs">
      <SmartLink className="home-link" href="/" aria-label={c.ui.breadcrumbHome}>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3 21.5 10.8H20.3V21H3.7V10.8H2.5Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M9.4 21.9V15.4Q9.4 14.4 10.4 14.4H13.6Q14.6 14.4 14.6 15.4V21.9Z" fill="var(--bg)" />
        </svg>
      </SmartLink>
    </p>
  );
}

/** Who performs, reviews and approves: the work passes along to a person. */
export function Duties({ page }: { page: en.PageCopy }) {
  const a = c.accountability;
  const who = page.accountability;
  if (!who) return null;
  const columns = [
    { label: a.performs, text: who.performs, Icon: PenLine },
    { label: a.reviews, text: who.reviews, Icon: Eye },
    { label: a.approves, text: who.approves, Icon: Stamp },
  ];
  return (
    <section className="pg-section">
      <Reveal>
        <h2 className="pg-title">{a.title}</h2>
      </Reveal>
      <dl className="pg-duties">
        {columns.map(({ label, text, Icon }) => (
          <Reveal key={label}>
            <dt>
              <span aria-hidden="true">
                <Icon strokeWidth={1.5} />
              </span>
              {label}
            </dt>
            <dd>{text}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}

/** The single next step that closes a page. */
export function Closing({ page }: { page: en.PageCopy }) {
  return (
    <section className="pg-close">
      <img src="/cyvorel-logo.svg" alt="" width="439" height="387" />
      <h2>{c.ui.nextStep}</h2>
      {page.next === 'primary' ? (
        <>
          <p>{primaryAction().note}</p>
          <p className="cta-row">
            <PrimaryButton />
          </p>
        </>
      ) : (
        <>
          <p>{page.next.text}</p>
          <p className="cta-row">
            <ButtonLink href={page.next.href}>{page.next.label}</ButtonLink>
          </p>
        </>
      )}
    </section>
  );
}
