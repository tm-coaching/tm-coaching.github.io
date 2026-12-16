// Met la refonte en ligne à la racine du dépôt (GitHub Pages sert la racine de main).
// Usage, depuis refonte-react/ : npm run build && node scripts/make-prod.mjs
// - écrit ../index.html à partir de dist/index.html, avec les balises SEO du site
//   (canonical, Bing msvalidate.01, Open Graph, données structurées sans prix, CSP) ;
// - remplace ../app/ par dist/app/ ;
// - met la date du jour dans ../sitemap.xml.
// Ne touche à rien d'autre à la racine (fichiers de vérification Google/IndexNow,
// 404, mentions légales, assets/, images de partage).
import { readFileSync, writeFileSync, rmSync, cpSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const proj = resolve(here, '..');
const root = resolve(proj, '..');
const dist = resolve(proj, 'dist');

if (!existsSync(resolve(dist, 'index.html'))) throw new Error('Lance d’abord npm run build');
const built = readFileSync(resolve(dist, 'index.html'), 'utf8');

// Récupère les deux fichiers générés par Vite (noms avec empreinte).
const js = built.match(/<script type="module" crossorigin src="\.\/(app\/[^"]+\.js)"><\/script>/)?.[1];
const css = built.match(/<link rel="stylesheet" crossorigin href="\.\/(app\/[^"]+\.css)">/)?.[1];
if (!js || !css) throw new Error('Fichiers JS/CSS introuvables dans dist/index.html');

const SITE = 'https://tmcoaching06.fr/';
const title = 'Teddy Malbranque — Coach sportif à Mouans-Sartoux et en ligne | TM Coaching';
const description =
  'Teddy Malbranque, coach sportif diplômé BPJEPS : coaching en studio à Mouans-Sartoux (O2GAM Training) et coaching en ligne. Aussi à domicile dans le 06.';
const ogTitle = 'Teddy Malbranque — TM Coaching, coach sportif en studio et en ligne';
const ogDescription =
  'Coaching en studio à Mouans-Sartoux et coaching en ligne. Appelle-moi au 06 62 25 11 09.';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SportsActivityLocation',
  name: 'TM Coaching — Teddy Malbranque, coach sportif',
  description: 'Coach sportif diplômé BPJEPS : coaching en studio à Mouans-Sartoux (O2GAM Training) et coaching en ligne, aussi à domicile dans les Alpes-Maritimes.',
  founder: {
    '@type': 'Person',
    name: 'Teddy Malbranque',
    jobTitle: 'Coach sportif',
    hasCredential: 'BPJEPS Activités de la Forme, option Haltérophilie Musculation',
    sameAs: ['https://instagram.com/ted.mlb'],
  },
  telephone: '+33662251109',
  email: 'TMcoaching4@gmail.com',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Pégomas',
    postalCode: '06580',
    addressRegion: 'Alpes-Maritimes',
    addressCountry: 'FR',
  },
  areaServed: [
    'Alpes-Maritimes', 'Mouans-Sartoux', 'Cannes', 'Mandelieu-la-Napoule', 'Le Cannet', 'Pégomas', 'Grasse', 'Mougins',
    'Antibes', 'Valbonne', 'Nice', 'Cagnes-sur-Mer', 'Vallauris', 'Saint-Raphaël', 'Fréjus', 'Théoule-sur-Mer',
  ],
  url: SITE,
  image: `${SITE}og-image.jpg`,
  logo: `${SITE}apple-touch-icon.png`,
  sameAs: ['https://instagram.com/ted.mlb'],
};

const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-src 'none'",
].join('; ');

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${ogTitle}">
<meta property="og:description" content="${ogDescription}">
<link rel="canonical" href="${SITE}">
<meta name="msvalidate.01" content="EA259410F6A9F4A74F817505472AAB1F" />
<meta name="msvalidate.01" content="E653B3EFA2D84D73F88755AB47736881" />
<meta property="og:url" content="${SITE}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:image" content="${SITE}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/png" href="apple-touch-icon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<script type="application/ld+json">
${JSON.stringify(jsonLd)}
</script>
<script type="module" crossorigin src="./${js}"></script>
<link rel="stylesheet" crossorigin href="./${css}">
</head>
<body>
<div id="root"></div>
<noscript>
<h1>Teddy Malbranque, coach sportif dans le 06</h1>
<p>Coaching en studio à Mouans-Sartoux (O2GAM Training) et coaching en ligne. Aussi à domicile dans le 06. Coach sportif diplômé BPJEPS.</p>
<p>Appelle-moi : <a href="tel:+33662251109">06 62 25 11 09</a> · <a href="https://wa.me/33662251109">WhatsApp</a> · <a href="mailto:TMcoaching4@gmail.com">TMcoaching4@gmail.com</a></p>
<p><a href="mentions-legales.html">Mentions légales</a></p>
</noscript>
</body>
</html>
`;

writeFileSync(resolve(root, 'index.html'), html);

rmSync(resolve(root, 'app'), { recursive: true, force: true });
cpSync(resolve(dist, 'app'), resolve(root, 'app'), { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const sitemapPath = resolve(root, 'sitemap.xml');
const sitemap = readFileSync(sitemapPath, 'utf8').replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`);
writeFileSync(sitemapPath, sitemap);

console.log(`index.html, app/ (${js}, ${css}) et sitemap.xml (${today}) mis à jour à la racine.`);
