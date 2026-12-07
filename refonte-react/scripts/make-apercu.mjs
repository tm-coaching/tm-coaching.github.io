// Fabrique un aperçu HTML autonome (un seul fichier, photos et police incluses) à partir de `vite build --mode singlefile`.
// Usage : node scripts/make-apercu.mjs <fichier de sortie>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2];
if (!out) {
  console.error('Usage : node scripts/make-apercu.mjs <fichier de sortie>');
  process.exit(1);
}
const dist = 'dist';
let html = readFileSync(join(dist, 'index.html'), 'utf8');
let scripts = 0;
let styles = 0;
html = html.replace(/<script type="module" crossorigin src="\.\/([^"]+\.js)"><\/script>/g, (_, file) => {
  scripts += 1;
  const js = readFileSync(join(dist, file), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script type="module">${js}</script>`;
});
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/([^"]+\.css)">/g, (_, file) => {
  styles += 1;
  return `<style>${readFileSync(join(dist, file), 'utf8')}</style>`;
});
if (scripts !== 1 || styles !== 1) {
  console.error(`Inattendu : ${scripts} script(s), ${styles} feuille(s) de style`);
  process.exit(1);
}
writeFileSync(out, html);
console.log(`${out} : ${(Buffer.byteLength(html) / 1024).toFixed(0)} Ko`);
