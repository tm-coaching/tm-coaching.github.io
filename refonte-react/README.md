# Refonte TM Coaching (React + Vite + TypeScript + Tailwind)

Nouvelle version du site, faite sur le modèle de prompt envoyé par Teddy le 2026-12-07
(écran de chargement 0 à 100, barre du haut fixe, sections plein écran en cartes arrondies,
photo partagée entre les cartes, apparition en cascade, noir et blanc, police Open Sauce One).

**Pas en ligne** : le site en ligne reste `index.html` à la racine du dépôt (branche `main`).

- `npm install` puis `npm run dev` pour travailler.
- `npm run build:apercu && node scripts/make-apercu.mjs apercu.html` : aperçu en un seul fichier HTML.
- `npm run build` : version à publier (dossier `dist/`, fichiers dans `dist/app/`).

Avant de publier à la place du site actuel : reprendre les balises de `index.html` (canonical, Open Graph,
`msvalidate.01` de Bing, CSP avec formsubmit.co, données structurées), garder `google63478bbdf2082c56.html`,
le fichier IndexNow, `mentions-legales.html`, `404.html`, `sitemap.xml`, `robots.txt`.
Le formulaire n'envoie de vraies demandes que depuis `tm-coaching.github.io` (champs identiques à l'ancien site,
lus par la routine qui crée les rendez-vous).
