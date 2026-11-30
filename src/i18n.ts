// The active language. English lives in copy.ts; each other language is a dictionary
// from the English text to its translation (src/locales). The language is fixed for a
// page load: changing it opens another address.
import * as en from './copy.ts';

export type Locale = 'en' | 'es' | 'ur';
export type Copy = typeof en;
export type Dictionary = Record<string, string>;

export const locales: Record<Locale, { dir: 'ltr' | 'rtl'; prefix: string }> = {
  en: { dir: 'ltr', prefix: '' },
  es: { dir: 'ltr', prefix: '/es' },
  ur: { dir: 'rtl', prefix: '/ur' },
};

/** Splits an address into its language and the address within that language. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const match = /^\/(es|ur)(?=\/|$)/.exec(pathname);
  if (!match) return { locale: 'en', path: pathname };
  return { locale: match[1] as Locale, path: pathname.slice(match[0].length) || '/' };
}

/** Replaces every string that has a translation. Addresses and ids are left as they are. */
export function translate<T>(value: T, dictionary: Dictionary): T {
  if (typeof value === 'string') {
    return (Object.hasOwn(dictionary, value) ? dictionary[value] : value) as T;
  }
  if (Array.isArray(value)) return value.map((item) => translate(item, dictionary)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, translate(item, dictionary)]),
    ) as T;
  }
  return value;
}

export let locale: Locale = 'en';
export let c: Copy = en;

export function setLocale(next: Locale, dictionary?: Dictionary) {
  locale = next;
  c = dictionary ? (translate({ ...en }, dictionary) as Copy) : en;
}

export const loadDictionary = async (next: Locale): Promise<Dictionary | undefined> => {
  if (next === 'es') return (await import('./locales/es.ts')).default;
  if (next === 'ur') return (await import('./locales/ur.ts')).default;
  return undefined;
};
