// Copies the self-hosted fonts into public/static/fonts.
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

const fonts = {
  'noto-sans-mende-kikakui': ['noto-sans-mende-kikakui-latin-400-normal.woff2'],
  'noto-sans': ['noto-sans-latin-400-normal.woff2', 'noto-sans-latin-600-normal.woff2'],
  'noto-nastaliq-urdu': [
    'noto-nastaliq-urdu-arabic-400-normal.woff2',
    'noto-nastaliq-urdu-arabic-600-normal.woff2',
  ],
};

mkdirSync(path('public/static/fonts'), { recursive: true });
for (const [family, files] of Object.entries(fonts)) {
  for (const file of files) {
    copyFileSync(
      path(`node_modules/@fontsource/${family}/files/${file}`),
      path(`public/static/fonts/${file}`),
    );
  }
  // The SIL Open Font License travels with the font files.
  copyFileSync(
    path(`node_modules/@fontsource/${family}/LICENSE`),
    path(`public/static/fonts/${family}-LICENSE.txt`),
  );
}
