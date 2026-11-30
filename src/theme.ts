// One theme object for the 3D scene, read from the CSS variables on :root.

const variables = {
  bg: '--bg',
  brand: '--brand',
  brandDark: '--brand-dark',
  brandTint: '--brand-tint',
  mark: '--mark',
  ink: '--ink',
  line: '--line',
} as const;

export type Theme = Record<keyof typeof variables, string>;

export function readTheme(): Theme {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    Object.entries(variables).map(([key, name]) => [key, style.getPropertyValue(name).trim()]),
  ) as Theme;
}
