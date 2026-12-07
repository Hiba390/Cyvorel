import { ArrowUp } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { c } from '../../i18n.ts';
import { SIGN_IN_URL } from '../../config.ts';
import { Placeholder } from './parts.tsx';
import { SmartLink } from './smart-link.tsx';

export function Footer() {
  const f = c.footer;
  const lenis = useLenis();
  const columns = [
    {
      title: c.nav.find((item) => item.menu)?.label ?? c.solutions.title,
      links: c.solutions.items.map((item) => ({ label: item.title, href: item.href })),
    },
    {
      title: f.linksTitle,
      links: [...f.links, { label: c.ui.signIn, href: SIGN_IN_URL }],
    },
  ];
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <SmartLink href="/" className="footer-logo" aria-label={c.ui.home}>
            <img src="/cyvorel-logo.svg" alt="" width="40" height="36" />
            <span>{c.brand.name}</span>
          </SmartLink>
          <p>{c.hero.category}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <SmartLink href={link.href}>{link.label}</SmartLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2>{f.companyTitle}</h2>
          <ul>
            {[f.legalName, f.address, f.registration].map((text) => (
              <li key={text}>
                <Placeholder text={text} sample />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap footer-end">
        <button
          type="button"
          className="to-top"
          onClick={() => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }))}
        >
          {c.ui.backToTop}
          <ArrowUp size={16} aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
