import { useEffect, useState } from 'react';
import { c } from '../../i18n.ts';
import { SIGN_IN_URL } from '../../config.ts';
import HalftoneWordmarkFooter from '../ui/halftone-wordmark-footer.tsx';

export function Footer() {
  const f = c.footer;
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.dataset.theme === 'dark');
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  const columns = [
    {
      title: c.pages['/solutions/'].heading,
      links: c.solutions.items.map((item) => ({ label: item.title, href: item.href })),
    },
    {
      title: f.linksTitle,
      links: [
        ...f.links.map((link) => ({ label: link.label, href: link.href })),
        { label: c.ui.signIn, href: SIGN_IN_URL },
      ],
    },
    {
      title: f.companyTitle,
      links: [
        { label: f.legalName, href: '/about/' },
        { label: f.address, href: '/about/' },
        { label: f.registration, href: '/about/' },
      ],
    },
  ];
  return (
    <HalftoneWordmarkFooter
      wordmark={c.brand.name.toLowerCase()}
      label={c.brand.name}
      meta={f.companyTitle}
      columns={columns}
      palette={
        dark
          ? { background: '#0f1216', ink: '#eef1f4', warm: '#4fc3ad' }
          : { background: '#ffffff', ink: '#15181d', warm: '#0a4c41' }
      }
      crop={-0.18}
      fontFamily="'Noto Sans Mende Kikakui', 'Noto Sans', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"
      monoFamily="var(--font-body)"
      height="clamp(460px, 56vw, 640px)"
    />
  );
}
