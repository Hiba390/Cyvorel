import { ArrowUp } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { c } from '../../i18n.ts';
import { SIGN_IN_URL } from '../../config.ts';
import { FooterWordmark } from './footer-wordmark.tsx';
import { Placeholder } from './parts.tsx';
import { SmartLink } from './smart-link.tsx';
import { FlipText } from '../ui/flip-links.tsx';

export function Footer() {
  const f = c.footer;
  const lenis = useLenis();
  const columns = [
    {
      title: c.pages['/solutions/'].heading,
      links: c.solutions.items.map((item) => ({ label: item.title, href: item.href })),
    },
    {
      title: f.linksTitle,
      links: [...f.links, { label: c.ui.signIn, href: SIGN_IN_URL }],
    },
  ];
  return (
    <footer className="site-footer">
      <div className="footer-frame">
        <div className="footer-columns">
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
        <SmartLink href="/" className="footer-logo" aria-label={c.ui.home}>
          <FooterWordmark word={c.brand.name} />
        </SmartLink>
        {/* Its own row, so it never sits over the logo. */}
        <div className="footer-end">
          <button
            type="button"
            className="to-top"
            onClick={() => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }))}
          >
            <FlipText text={c.ui.backToTop} />
            <ArrowUp size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
