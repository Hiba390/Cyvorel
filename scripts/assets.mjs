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

// Inter & Plus Jakarta Sans, one variable file per script range.
for (const file of ['inter-latin-wght-normal.woff2', 'inter-latin-ext-wght-normal.woff2']) {
  copyFileSync(
    path(`node_modules/@fontsource-variable/inter/files/${file}`),
    path(`public/static/fonts/${file}`),
  );
}
copyFileSync(
  path('node_modules/@fontsource-variable/inter/LICENSE'),
  path('public/static/fonts/inter-LICENSE.txt'),
);
for (const file of [
  'plus-jakarta-sans-latin-wght-normal.woff2',
  'plus-jakarta-sans-latin-ext-wght-normal.woff2',
]) {
  copyFileSync(
    path(`node_modules/@fontsource-variable/plus-jakarta-sans/files/${file}`),
    path(`public/static/fonts/${file}`),
  );
}
copyFileSync(
  path('node_modules/@fontsource-variable/plus-jakarta-sans/LICENSE'),
  path('public/static/fonts/plus-jakarta-sans-LICENSE.txt'),
);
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
