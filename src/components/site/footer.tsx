import { c } from '../../i18n.ts';
import { SIGN_IN_URL } from '../../config.ts';
import { Todo } from './parts.tsx';
import { SmartLink } from './smart-link.tsx';

export function Footer() {
  const f = c.footer;
  const columns = [
    { title: c.pages['/solutions/'].heading, links: c.solutions.items },
    { title: f.linksTitle, links: [...f.links, { title: c.ui.signIn, href: SIGN_IN_URL }] },
  ];
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid" data-snap>
        <div className="footer-brand">
          <SmartLink href="/" className="footer-logo" aria-label={c.ui.home}>
            <img src="/cyvorel-logo.svg" alt="" width="55" height="48" />
            <span>{c.brand.name}</span>
          </SmartLink>
          <h2>{f.companyTitle}</h2>
          <p>
            <Todo text={f.legalName} />
          </p>
          <p>
            <Todo text={f.address} />
          </p>
          <p>
            <Todo text={f.registration} />
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <SmartLink href={link.href}>
                    {'label' in link ? link.label : link.title}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
