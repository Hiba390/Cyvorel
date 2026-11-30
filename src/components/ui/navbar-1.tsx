'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { ChevronDown, Menu, X } from 'lucide-react';
import { LAUNCH_MODE, SIGN_IN_URL } from '../../config.ts';
import { actions, brand, languages, nav, ui } from '../../copy.ts';
import { cn } from '../../lib/utils.ts';

export interface NavbarLink {
  label: string;
  href: string;
}

export interface NavbarProps {
  /** Address of the current page, used to mark the current link. */
  path?: string;
  links?: NavbarLink[];
  signIn?: NavbarLink;
  cta?: NavbarLink;
  logoSrc?: string;
}

const isCurrent = (path: string, href: string) =>
  path === href || (href === '/solutions/' && path.startsWith('/solutions/'));

const linkClass =
  'inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-gray-900 no-underline transition-colors hover:text-gray-600';

const ctaClass =
  'inline-flex items-center justify-center whitespace-nowrap rounded-full bg-black text-white no-underline transition-colors hover:bg-gray-800 hover:text-white';

/** Languages without a full translation are listed but cannot be chosen. */
function LanguageMenu({ path, className }: { path: string; className?: string }) {
  return (
    <details className={cn('language relative', className)}>
      <summary className="inline-flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center gap-1 text-sm font-medium text-gray-900">
        <span className="visually-hidden">{ui.language}: </span>
        {ui.languageCurrent}
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </summary>
      <ul className="absolute right-0 z-10 m-0 min-w-56 list-none rounded-2xl bg-white p-2 text-sm shadow-lg">
        {languages.map((language) => (
          <li key={language.code}>
            {language.ready ? (
              <a
                href={path === '/404' ? '/' : path}
                lang={language.code}
                hrefLang={language.code}
                aria-current="true"
                className="flex px-3 py-2 text-gray-900 no-underline hover:text-gray-600"
              >
                {language.name}
              </a>
            ) : (
              <span
                aria-disabled="true"
                title={ui.comingSoon}
                className="flex cursor-not-allowed justify-between gap-4 px-3 py-2 text-gray-500"
              >
                <span lang={language.code}>{language.name}</span> <small>{ui.comingSoon}</small>
              </span>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

const Navbar1 = ({
  path = '/',
  links = nav,
  signIn = { label: ui.signIn, href: SIGN_IN_URL },
  cta = actions[LAUNCH_MODE],
  logoSrc = '/cyvorel-logo.svg',
}: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  const toggleMenu = () => setIsOpen((open) => !open);

  // While the menu covers the page: hold the page still, keep focus inside, close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const opener = openButton.current;
    const focusable = () =>
      [...(dialog.current?.querySelectorAll<HTMLElement>('a[href], button, summary') ?? [])].filter(
        (element) => element.offsetParent !== null,
      );
    focusable()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
      if (event.key !== 'Tab') return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const desktop = matchMedia('(min-width: 64rem)');
    const onResize = () => desktop.matches && setIsOpen(false);
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    document.documentElement.classList.add('menu-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
      document.documentElement.classList.remove('menu-open');
      opener?.focus();
    };
  }, [isOpen]);

  return (
    // LazyMotion loads only the animation features used here, which keeps the script small.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="flex w-full justify-center px-4 py-4">
          <div className="relative z-10 flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-1 rounded-[2rem] bg-white px-3 py-2 shadow-lg ring-1 ring-black/5 sm:gap-x-3 sm:rounded-full sm:px-6">
            <div className="flex items-center">
              <m.div className="lg:mr-6" whileHover={{ rotate: 10 }} transition={{ duration: 0.3 }}>
                <a
                  href="/"
                  aria-label={ui.home}
                  className="flex min-h-11 min-w-11 items-center justify-center"
                >
                  <img src={logoSrc} alt="" width="36" height="32" className="block h-8 w-auto" />
                </a>
              </m.div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-7 lg:flex" aria-label={ui.mainNav}>
              {links.map((item) => (
                <m.div key={item.href} whileHover={{ scale: 1.05 }}>
                  <a
                    href={item.href}
                    aria-current={isCurrent(path, item.href) ? 'page' : undefined}
                    className={cn(
                      linkClass,
                      'aria-[current=page]:underline aria-[current=page]:underline-offset-8',
                    )}
                  >
                    {item.label}
                  </a>
                </m.div>
              ))}
            </nav>

            {/* Language, Sign in and the primary action stay visible */}
            <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:gap-4">
              <LanguageMenu path={path} className="hidden lg:block" />
              <a href={signIn.href} className={linkClass}>
                {signIn.label}
              </a>
              <m.div whileHover={{ scale: 1.05 }}>
                <a
                  href={cta.href}
                  className={cn(ctaClass, 'min-h-11 px-3 text-sm sm:px-5')}
                  data-primary
                >
                  {cta.label}
                </a>
              </m.div>
            </div>

            {/* Mobile Menu Button */}
            <m.button
              ref={openButton}
              type="button"
              className="menu-button flex h-11 w-11 cursor-pointer items-center justify-center border-0 bg-transparent p-0 lg:hidden"
              onClick={toggleMenu}
              whileTap={{ scale: 0.9 }}
              aria-expanded={isOpen}
              aria-label={ui.menu}
            >
              <Menu className="h-6 w-6 text-gray-900" aria-hidden="true" />
            </m.button>
          </div>

          {/* Mobile Menu Overlay */}
          <AnimatePresence>
            {isOpen && (
              <m.div
                ref={dialog}
                role="dialog"
                aria-modal="true"
                aria-label={ui.menu}
                data-lenis-prevent
                className="mobile-panel fixed inset-0 z-50 h-dvh overflow-auto bg-white px-6 pt-24 pb-10 lg:hidden"
                initial={{ opacity: 0, x: '100%' }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              >
                <m.button
                  type="button"
                  className="absolute top-6 right-6 flex h-11 w-11 cursor-pointer items-center justify-center border-0 bg-transparent p-2"
                  onClick={toggleMenu}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  aria-label={ui.closeMenu}
                >
                  <X className="h-6 w-6 text-gray-900" aria-hidden="true" />
                </m.button>
                <div className="flex flex-col gap-4">
                  <nav className="flex flex-col gap-4" aria-label={ui.mainNav}>
                    {[...links, signIn].map((item, i) => (
                      <m.div
                        key={item.href}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 + 0.1 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        <a
                          href={item.href}
                          aria-current={isCurrent(path, item.href) ? 'page' : undefined}
                          className={cn(linkClass, 'text-base')}
                          onClick={toggleMenu}
                        >
                          {item.label}
                        </a>
                      </m.div>
                    ))}
                  </nav>
                  <LanguageMenu path={path} />

                  <m.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="pt-6"
                  >
                    <a
                      href={cta.href}
                      className={cn(ctaClass, 'w-full px-5 py-3 text-base')}
                      onClick={toggleMenu}
                    >
                      {cta.label}
                    </a>
                  </m.div>
                </div>
              </m.div>
            )}
          </AnimatePresence>

          {/* Without JavaScript the menu button cannot work, so the links are listed. */}
          <noscript>
            <nav
              className="flex flex-wrap justify-center gap-4 pt-2 lg:hidden"
              aria-label={brand.name}
            >
              {links.map((item) => (
                <a key={item.href} href={item.href} className={linkClass}>
                  {item.label}
                </a>
              ))}
            </nav>
          </noscript>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
};

export { Navbar1 };
