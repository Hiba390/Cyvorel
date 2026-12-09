'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { ChevronDown, Menu, X } from 'lucide-react';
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
  /** A link that opens a menu of the five solution areas instead of a page. */
  menu?: 'solutions';
}

export interface NavbarProps {
  /** Address of the current page, used to mark the current link. */
  path?: string;
  links?: NavbarLink[];
  signIn?: NavbarLink;
  cta?: NavbarLink;
  logoSrc?: string;
}

const isCurrent = (path: string, hash: string, href: string) =>
  path === href || (path === '/' && href.startsWith('/#') && hash === href.slice(1));

const linkClass = 'nav-text-link';

const ctaClass = 'nav-cta-pill';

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

/** The main links. Solutions is a button that opens a menu listing the five areas. */
function DesktopNav({
  links,
  path,
  hash,
  open,
  onToggle,
}: {
  links: NavbarLink[];
  path: string;
  hash: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <nav className="nav-menu hidden lg:block" aria-label={c.ui.mainNav}>
      <ul className="nav-list">
        {links.map((item) => (
          <li key={item.label}>
            {item.menu ? (
              <button
                type="button"
                className={cn(linkClass, 'nav-link nav-menu-button')}
                aria-expanded={open}
                aria-controls="solutions-menu"
                onClick={onToggle}
              >
                {item.label}
                <ChevronDown className="nav-chevron h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <SmartLink
                href={item.href}
                aria-current={isCurrent(path, hash, item.href) ? 'page' : undefined}
                className={cn(linkClass, 'nav-link')}
              >
                {item.label}
              </SmartLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The Solutions menu: pick one of the five areas. */
function SolutionsMenu({
  open,
  path,
  onClose,
}: {
  open: boolean;
  path: string;
  onClose: () => void;
}) {
  const { solutions } = c;
  const label = c.nav.find((item) => item.menu)?.label ?? solutions.title;
  return (
    <div id="solutions-menu" className="mega" hidden={!open}>
      <div className="mega-side">
        <p className="mega-title">{label}</p>
        <p className="mega-lead">{solutions.intro}</p>
        {/* The five kinds of work as files. The one pointed at is drawn out of the fan. */}
        <div className="mega-fan" aria-hidden="true">
          {solutions.items.map((area) => {
            const Icon = areaIcons[area.key];
            return (
              <span key={area.key} data-for={area.key}>
                <Icon size={20} strokeWidth={1.6} />
              </span>
            );
          })}
        </div>
      </div>
      <ul className="mega-grid">
        {solutions.items.map((area) => {
          const Icon = areaIcons[area.key];
          return (
            <li key={area.href}>
              <SmartLink
                href={area.href}
                className="mega-link"
                data-area={area.key}
                aria-current={path === area.href ? 'page' : undefined}
                onClick={onClose}
              >
                <span className="icon-tile">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="mega-text">
                  <strong>{area.title.split(',')[0]}</strong>
                  <span>{area.short}</span>
                </span>
              </SmartLink>
            </li>
          );
        })}
      </ul>
    </div>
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
  const [areasOpen, setAreasOpen] = useState(false);
  const { key: routeKey, hash } = useLocation();
  const bar = useRef<HTMLDivElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  const toggleMenu = () => setIsOpen((open) => !open);

  // The Solutions menu closes on a new page, on Escape, and on a click anywhere outside it.
  useEffect(() => setAreasOpen(false), [routeKey]);
  useEffect(() => {
    if (!areasOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setAreasOpen(false);
    const onDown = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Node)) setAreasOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [areasOpen]);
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
        <div ref={bar} className="relative mx-auto flex w-(--container) flex-col">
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
            <DesktopNav
              links={links}
              path={path}
              hash={hash}
              open={areasOpen}
              onToggle={() => setAreasOpen((open) => !open)}
            />

            {/* Language, Sign in and the primary action stay visible */}
            <div className="nav-actions ms-auto flex items-center gap-2 self-stretch lg:gap-4">
              <LanguageMenu path={path} className="hidden lg:block" />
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

          <SolutionsMenu
            open={areasOpen}
            path={path}
            onClose={() => setAreasOpen(false)}
          />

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
                        key={item.label}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 + 0.1 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        {item.menu ? (
                          <span className={cn(linkClass, 'text-base')}>{item.label}</span>
                        ) : (
                          <SmartLink
                            href={item.href}
                            aria-current={isCurrent(path, hash, item.href) ? 'page' : undefined}
                            className={cn(linkClass, 'text-base')}
                            onClick={toggleMenu}
                          >
                            {item.label}
                          </SmartLink>
                        )}
                        {item.menu ? (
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
              {links.flatMap((item) =>
                item.menu
                  ? solutions.items.map((area) => (
                      <SmartLink key={area.href} href={area.href} className={linkClass}>
                        {area.title}
                      </SmartLink>
                    ))
                  : [
                      <SmartLink key={item.href} href={item.href} className={linkClass}>
                        {item.label}
                      </SmartLink>,
                    ],
              )}
            </nav>
          </noscript>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
};

export { Navbar1 };
