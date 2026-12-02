'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { NavigationMenu } from 'radix-ui';
import { useLocation } from 'react-router';
import { LAUNCH_MODE, SIGN_IN_URL } from '../../config.ts';
import { c, locale, locales } from '../../i18n.ts';
import { cn } from '../../lib/utils.ts';
import { areaIcons } from '../site/area-icons.ts';
import { SmartLink } from '../site/smart-link.tsx';
import { FlipText } from './flip-links.tsx';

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
  'inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-(--ink) no-underline transition-colors hover:text-(--text-2)';

const ctaClass =
  'inline-flex items-center justify-center whitespace-nowrap rounded bg-(--brand) text-(--bg) no-underline transition-colors hover:bg-(--brand-dark) hover:text-(--bg)';

/** Each language has its own address, so choosing one loads that page. */
function LanguageMenu({ path, className }: { path: string; className?: string }) {
  const { languages, ui } = c;
  const page = path === '/404' ? '/' : path;
  return (
    <details className={cn('language relative', className)}>
      <summary className="inline-flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center gap-1 text-sm font-medium text-(--ink)">
        <span className="visually-hidden">{ui.language}: </span>
        {ui.languageCurrent}
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </summary>
      <ul className="absolute end-0 z-10 m-0 min-w-44 list-none border border-solid border-(--line) bg-(--bg) p-2 text-sm shadow-lg">
        {languages.map((language) => (
          <li key={language.code}>
            <a
              href={locales[language.code].prefix + page}
              lang={language.code}
              hrefLang={language.code}
              aria-current={language.code === locale ? 'true' : undefined}
              className="flex px-3 py-2 text-(--ink) no-underline hover:text-(--brand) aria-[current=true]:underline"
            >
              <FlipText text={language.name} />
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Switches between light and dark. public/theme.js applies the choice before paint. */
function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(document.documentElement.dataset.theme === 'dark');
    read();
    addEventListener('themechange', read);
    return () => removeEventListener('themechange', read);
  }, []);
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('cy-theme', next);
    } catch {
      // Storage is blocked: the choice lasts until the next page load.
    }
    dispatchEvent(new Event('themechange'));
  };
  return (
    <button
      type="button"
      className="theme-toggle flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-(--ink)"
      aria-label={c.ui.darkTheme}
      title={c.ui.darkTheme}
      aria-pressed={dark}
      onClick={toggle}
    >
      <Moon className="icon-moon h-5 w-5" aria-hidden="true" />
      <Sun className="icon-sun h-5 w-5" aria-hidden="true" />
    </button>
  );
}

/** The main links. Solutions also opens a list of its five areas. */
function DesktopNav({ links, path }: { links: NavbarLink[]; path: string }) {
  const { solutions, ui } = c;
  const [menu, setMenu] = useState('');
  const { key } = useLocation();
  useEffect(() => setMenu(''), [key]);

  return (
    <NavigationMenu.Root
      className="nav-menu hidden lg:block"
      aria-label={ui.mainNav}
      value={menu}
      onValueChange={setMenu}
    >
      <NavigationMenu.List className="nav-list">
        {links.map((item) => {
          const link = (
            <NavigationMenu.Link asChild active={isCurrent(path, item.href)}>
              <SmartLink
                href={item.href}
                aria-current={isCurrent(path, item.href) ? 'page' : undefined}
                className={cn(linkClass, 'nav-link')}
              >
                {item.label}
              </SmartLink>
            </NavigationMenu.Link>
          );
          if (item.href !== '/solutions/') {
            return <NavigationMenu.Item key={item.href}>{link}</NavigationMenu.Item>;
          }
          return (
            <NavigationMenu.Item key={item.href} value="solutions" className="nav-item-menu">
              {link}
              <NavigationMenu.Trigger className="nav-trigger" aria-label={ui.areasMenu}>
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="nav-dropdown">
                <ul>
                  {solutions.items.map((area) => {
                    const Icon = areaIcons[area.key];
                    return (
                      <li key={area.href}>
                        <NavigationMenu.Link asChild active={path === area.href}>
                          <SmartLink href={area.href}>
                            <span className="icon-tile">
                              <Icon size={18} aria-hidden="true" />
                            </span>
                            {area.title}
                          </SmartLink>
                        </NavigationMenu.Link>
                      </li>
                    );
                  })}
                </ul>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          );
        })}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}

const Navbar1 = ({
  path = '/',
  links = c.nav,
  signIn = { label: c.ui.signIn, href: SIGN_IN_URL },
  cta = c.actions[LAUNCH_MODE],
  logoSrc = '/cyvorel-logo.svg',
}: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  const toggleMenu = () => setIsOpen((open) => !open);
  const { brand, solutions, ui } = c;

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
        <div className="mx-auto flex w-(--container) flex-col">
          <div className="nav-bar relative z-10 flex w-full items-center gap-x-1 ps-2 sm:gap-x-3 sm:ps-4">
            <div className="flex items-center">
              <m.div className="lg:me-5" whileHover={{ rotate: 10 }} transition={{ duration: 0.3 }}>
                <SmartLink
                  href="/"
                  aria-label={ui.home}
                  className="flex min-h-11 min-w-11 items-center justify-center"
                >
                  <img src={logoSrc} alt="" width="36" height="32" className="block h-8 w-auto" />
                </SmartLink>
              </m.div>
            </div>

            {/* Desktop Navigation */}
            <DesktopNav links={links} path={path} />

            {/* Language, Sign in and the primary action stay visible */}
            <div className="nav-actions ms-auto flex items-center gap-2 self-stretch lg:gap-4">
              <LanguageMenu path={path} className="hidden lg:block" />
              <ThemeToggle />
              <SmartLink href={signIn.href} className={linkClass}>
                {signIn.label}
              </SmartLink>
              <SmartLink
                href={cta.href}
                className={cn(ctaClass, 'nav-cta self-stretch px-3 text-sm sm:px-6')}
                data-primary
              >
                {cta.label}
              </SmartLink>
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
              <Menu className="h-6 w-6 text-(--ink)" aria-hidden="true" />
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
                className="mobile-panel fixed inset-0 z-50 h-dvh overflow-auto bg-(--bg) px-6 pt-24 pb-10 lg:hidden"
                initial={{ opacity: 0, x: '100%' }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              >
                <m.button
                  type="button"
                  className="absolute top-6 end-6 flex h-11 w-11 cursor-pointer items-center justify-center border-0 bg-transparent p-2"
                  onClick={toggleMenu}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  aria-label={ui.closeMenu}
                >
                  <X className="h-6 w-6 text-(--ink)" aria-hidden="true" />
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
                        <SmartLink
                          href={item.href}
                          aria-current={isCurrent(path, item.href) ? 'page' : undefined}
                          className={cn(linkClass, 'text-base')}
                          onClick={toggleMenu}
                        >
                          {item.label}
                        </SmartLink>
                        {item.href === '/solutions/' ? (
                          <ul className="mobile-areas">
                            {solutions.items.map((area) => (
                              <li key={area.href}>
                                <SmartLink
                                  href={area.href}
                                  aria-current={path === area.href ? 'page' : undefined}
                                  className={linkClass}
                                  onClick={toggleMenu}
                                >
                                  {area.title}
                                </SmartLink>
                              </li>
                            ))}
                          </ul>
                        ) : null}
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
                    <SmartLink
                      href={cta.href}
                      className={cn(ctaClass, 'w-full px-5 py-3 text-base')}
                      onClick={toggleMenu}
                    >
                      {cta.label}
                    </SmartLink>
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
                <SmartLink key={item.href} href={item.href} className={linkClass}>
                  {item.label}
                </SmartLink>
              ))}
            </nav>
          </noscript>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
};

export { Navbar1 };
