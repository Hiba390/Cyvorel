// Fails the build when banned wording appears in the copy or the built pages.
//   --source-only  check src/copy.ts and src/data/status.ts
//   --publish      also fail on sample data, placeholders and unconfirmed statuses
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import es from '../src/locales/es.ts';
import ur from '../src/locales/ur.ts';

export const banned = [
  ['FTR', /\bFTR\b/i],
  ['Frontier Readiness', /frontier[\s-]+readiness/i],
  ['cockpit', /\bcockpits?\b/i],
  ['spine', /\bspines?\b/i],
  ['substrate', /\bsubstrates?\b/i],
  ['surface', /\bsurfac(e|es|ed|ing)\b/i],
  ['pillar', /\bpillars?\b/i],
  ['autopilot', /\bauto[\s-]?pilot/i],
  ['10 agents', /\b(10|ten)[\s-]+agents?\b/i],
  ['kill-switch', /\bkill[\s-]?switch/i],
  ['Where GRC stops', /where\s+GRC\s+stops/i],
  ['18 months', /\b18[\s-]+months?\b/i],
  ['live', /\blive\b/i],
  ['continuous', /\bcontinuous(ly)?\b/i],
  ['verified', /\bverified\b/i],
  ['attested', /\battested\b/i],
  ['proves', /\bproves\b/i],
  ['in one click', /\b(one|1)[\s-]click\b/i],
  ['audit-ready', /\baudit[\s-]?ready\b/i],
  // "certified public accountant" is a professional title, not a claim about a customer.
  ['certified', /\bcertified\b(?!\s+public\s+accountant)/i],
  ['Trusted by', /\btrusted\s+by\b/i],
  ['100%', /\b100\s?(%|per\s?cent)/i],
  // Spanish equivalents. Urdu wording needs a reader's review.
  ['en vivo / en directo', /\ben (vivo|directo|tiempo real)\b/i],
  ['continuo', /\bcontinu(o|a|os|as|amente)\b/i],
  ['verificado', /\bverificad[oa]s?\b/i],
  ['certificado', /\bcertificad[oa]s?\b/i],
  ['auditoría lista', /\blist[oa]s? para auditor/i],
  ['con la confianza de', /\bcon la confianza de\b/i],
];

/** The "·" separator is allowed only in the example ribbon. */
const separator = /(?<!Example data |Datos de ejemplo |مثالی ڈیٹا )·/;

export function findBanned(text) {
  const hits = banned.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
  if (separator.test(text)) hits.push('"·" separator');
  return hits;
}

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', middot: '·' };
const decode = (s) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (match, e) =>
    e[0] === '#'
      ? String.fromCodePoint(Number(e[1].toLowerCase() === 'x' ? `0${e.slice(1)}` : e.slice(1)))
      : (entities[e] ?? match),
  );

/** Everything a visitor or a screen reader can read in a built page. */
export function readableText(html) {
  const body = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<meta http-equiv[^>]*>/gi, ' ');
  const attributes = [
    ...body.matchAll(
      /\s(?:alt|aria-label|title|placeholder|content)="([^"]*)"/gi,
    ),
  ].map((m) => m[1]);
  const comments = [...body.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1]);
  const text = body.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ');
  return decode([text, ...attributes, ...comments].join('\n')).replace(/[ \t]+/g, ' ');
}

function main() {
  const args = new Set(process.argv.slice(2));
  const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
  const errors = [];

  for (const file of ['src/copy.ts', 'src/data/status.ts', 'src/locales/es.ts', 'src/locales/ur.ts']) {
    readFileSync(path(file), 'utf8')
      .split('\n')
      .forEach((line, i) => {
        for (const hit of findBanned(line)) errors.push(`${file}:${i + 1} banned: ${hit}`);
      });
  }

  if (!args.has('--source-only')) {
    if (!existsSync(path('dist/404.html'))) {
      errors.push('dist/ is missing or incomplete. Run the build first.');
    } else {
      const english = readFileSync(path('src/copy.ts'), 'utf8').match(/meta: '([^']+)'/)[1];
      const metas = { en: english, es: es[english], ur: ur[english] };
      const files = readdirSync(path('dist'), { recursive: true }).map((f) =>
        f.replaceAll('\\', '/'),
      );
      for (const file of files.filter((f) => /\.(html|css|js|svg)$/.test(f))) {
        const source = readFileSync(path(`dist/${file}`), 'utf8');
        if (/fonts\.(googleapis|gstatic)\.com/i.test(source))
          errors.push(`dist/${file} requests Google Fonts`);
        if (!file.endsWith('.html')) continue;

        const text = readableText(source);
        for (const hit of findBanned(text)) errors.push(`dist/${file} banned: ${hit}`);
        const meta = metas[file.match(/^(es|ur)\//)?.[1] ?? 'en'];
        const h1 = source.match(/<h1\b/g)?.length ?? 0;
        if (h1 !== 1) errors.push(`dist/${file} has ${h1} h1 elements`);
        if (!source.includes(`<title>${meta}</title>`))
          errors.push(`dist/${file} has the wrong title`);
        if (!source.includes(`name="description" content="${meta}"`))
          errors.push(`dist/${file} has the wrong description`);
        for (const [, href] of source.matchAll(/<a\b[^>]*?href="(\/[^"#?]*)/g)) {
          if (!existsSync(path(`dist${href}${href.endsWith('/') ? 'index.html' : ''}`)))
            errors.push(`dist/${file} links to missing page ${href}`);
        }
        if (/^((es|ur)\/)?index\.html$/.test(file)) {
          const hero = source.match(/<section id="hero"[\s\S]*?<\/section>/)?.[0];
          if (!hero) errors.push('The hero section was not found');
          else if (/\b(ISO|SOC\s?2)\b/.test(readableText(hero)))
            errors.push('The hero names a single standard');
          const primary = new Set(
            [...source.matchAll(/<a\b([^>]*\sdata-primary\b[^>]*)>([\s\S]*?)<\/a>/g)].map(
              (m) => `${readableText(m[2]).trim()} -> ${m[1].match(/href="([^"]+)"/)?.[1]}`,
            ),
          );
          if (primary.size !== 1)
            errors.push(`Primary action differs across the page: ${[...primary].join(', ')}`);
        }
        if (args.has('--publish') && /class="placeholder\b/.test(source))
          errors.push(`dist/${file} still has sample data or placeholders`);
      }
    }
    if (
      args.has('--publish') &&
      /confirmed: false/.test(readFileSync(path('src/data/status.ts'), 'utf8'))
    ) {
      errors.push('src/data/status.ts has unconfirmed statuses');
    }
  }

  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(`\nClaim check failed with ${errors.length} problem(s).`);
    process.exit(1);
  }
  console.log(`Claim check passed (${args.has('--source-only') ? 'source' : 'source and built pages'}).`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
