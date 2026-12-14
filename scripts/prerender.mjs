/**
 * Build step 3 of 3 (see "build" in package.json): turns the client build into
 * five static, crawlable pages.
 *
 * For every page in src/pages.ts it renders the React tree to HTML with the
 * same mock API content the browser will fetch (public/api/*.json), writes it
 * into dist/<page>.html together with that page's title, description,
 * canonical URL, Open Graph / Twitter tags and JSON-LD, then writes
 * dist/sitemap.xml and dist/robots.txt.
 *
 * Environment:
 *   SITE_URL      public address of the site, ending in /   (default https://trovepp.in/)
 *   SITE_NOINDEX  "1" (or the --noindex flag, used by `npm run build:demo`) for demo/staging
 *                 copies: adds <meta name="robots" content="noindex"> and a disallow-all robots.txt
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const SITE_URL = (process.env.SITE_URL || 'https://trovepp.in/').replace(/\/?$/, '/');
const NOINDEX = process.env.SITE_NOINDEX === '1' || process.argv.includes('--noindex');

const { render, pages } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

const readJson = async (rel) => JSON.parse(await readFile(path.join(root, 'public', rel), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON inside <script>: never let content close the tag
const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const pageUrl = (p) => (p.file === 'index.html' ? SITE_URL : SITE_URL + p.file);
const abs = (src) => new URL(src, SITE_URL).href;

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const common = await readJson('api/common.json');
const { company, contact } = common;

const organisation = {
  '@type': 'ProfessionalService',
  '@id': SITE_URL + '#organisation',
  name: company.name,
  alternateName: company.fullName,
  slogan: company.slogan,
  url: SITE_URL,
  logo: abs('logo.png'),
  image: abs('assets/banners/home.jpg'),
  telephone: contact.call.display,
  email: contact.email.addresses,
  address: {
    '@type': 'PostalAddress',
    streetAddress: contact.visit.lines.slice(0, 2).join(', '),
    addressLocality: 'Coimbatore',
    postalCode: '641005',
    addressRegion: 'Tamil Nadu',
    addressCountry: 'IN',
  },
};

function replaceOnce(html, search, replacement, label) {
  if (!html.includes(search)) throw new Error(`prerender: "${label}" not found in dist/index.html`);
  return html.replace(search, () => replacement);
}

for (const page of pages) {
  const content = await readJson(page.api);
  const data = { page: page.id, common, content };
  const markup = render(data);
  const url = pageUrl(page);
  const navLabel = common.nav.find((n) => n.id === page.id)?.label ?? page.id;
  const image = abs(content.banner?.src ?? content.hero?.image?.src ?? content.hero?.slides?.[0]?.image?.src ?? 'assets/banners/home.jpg');

  const graph = [
    organisation,
    {
      '@type': 'WebPage',
      '@id': url,
      url,
      name: content.seo.title,
      description: content.seo.description,
      isPartOf: { '@type': 'WebSite', name: company.name, url: SITE_URL },
      about: { '@id': organisation['@id'] },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        ...(page.id === 'home' ? [] : [{ '@type': 'ListItem', position: 2, name: navLabel, item: url }]),
      ],
    },
  ];
  if (page.id === 'people') {
    for (const m of content.members.filter((m) => m.published)) {
      graph.push({
        '@type': 'Person',
        name: m.name,
        jobTitle: m.designation,
        image: abs(m.photo.src),
        worksFor: { '@id': organisation['@id'] },
      });
    }
  }

  const head = [
    `<link rel="canonical" href="${esc(url)}" />`,
    ...(content.seo.keywords ? [`<meta name="keywords" content="${esc(content.seo.keywords)}" />`] : []),
    NOINDEX ? '<meta name="robots" content="noindex, nofollow" />' : '<meta name="robots" content="index, follow" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(company.name)}" />`,
    `<meta property="og:title" content="${esc(content.seo.title)}" />`,
    `<meta property="og:description" content="${esc(content.seo.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    '<meta property="og:locale" content="en_IN" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(content.seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(content.seo.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    jsonLd({ '@context': 'https://schema.org', '@graph': graph }),
  ].join('\n    ');

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(content.seo.title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(content.seo.description)}" />`);
  html = html.replace(/\s*<!-- Page title,[^>]*-->/, '');
  html = replaceOnce(html, '</head>', `    ${head}\n  </head>`, '</head>');
  html = replaceOnce(html, '<body>', `<body data-page="${esc(page.id)}">`, '<body>');
  html = replaceOnce(html, '<div id="root"></div>', `<div id="root">${markup}</div>`, 'root div');

  await writeFile(path.join(dist, page.file), html);
  console.log(`prerendered ${page.file.padEnd(14)} ${(markup.length / 1024).toFixed(1)} KB  ${content.seo.title}`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${esc(pageUrl(p))}</loc><lastmod>${today}</lastmod><priority>${p.id === 'home' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);
await writeFile(
  path.join(dist, 'robots.txt'),
  NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /enquiry.php\n\nSitemap: ${SITE_URL}sitemap.xml\n`,
);
console.log(`sitemap.xml + robots.txt for ${SITE_URL}${NOINDEX ? ' (noindex)' : ''}`);

await rm(ssrDir, { recursive: true, force: true });
