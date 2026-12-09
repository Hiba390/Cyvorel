// The one next step that closes a redesigned page: a navy panel.
import type * as en from '../../copy.ts';
import { c } from '../../i18n.ts';
import { ButtonLink } from '../ui/button.tsx';
import { PrimaryButton, primaryAction } from './parts.tsx';

export function Finale({ page }: { page: en.PageCopy }) {
  const next = page.next === 'primary' ? null : page.next;
  return (
    <section className="pg-finale" aria-labelledby="next-title">
      <img src="/cyvorel-logo.svg" alt="" width="439" height="387" />
      <h2 id="next-title">{c.ui.nextStep}</h2>
      <div>
        <p>{next ? next.text : primaryAction().note}</p>
        <p className="cta-row">
          {next ? <ButtonLink href={next.href}>{next.label}</ButtonLink> : <PrimaryButton />}
        </p>
      </div>
    </section>
  );
}
