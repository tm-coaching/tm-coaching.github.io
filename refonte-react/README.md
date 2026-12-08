# Refonte TM Coaching (React + Vite + TypeScript + Tailwind)

Nouvelle version du site, faite sur le modèle de prompt envoyé par Teddy le 2026-12-07
(écran de chargement 0 à 100, barre du haut fixe, sections plein écran en cartes arrondies,
photo partagée entre les cartes, apparition en cascade, noir et blanc, police Open Sauce One).

2026-12-08, retour de Teddy (« trop chargé », « une info à la fois sur l'écran ») : la page est une suite
d'écrans plein écran, un seul message chacun, et le défilement se cale sur chaque écran
(`scroll-snap-type: y mandatory` + `snap-start snap-always`) : accueil, à domicile, en salle, à distance,
le coach, la zone, la première séance, puis le contact (seul écran plus haut que la fenêtre, il défile
librement jusqu'au pied de page). Les détails retirés (tarifs du suivi à distance selon le nombre de séances,
liste des villes, mosaïque de cartes) peuvent revenir sur demande. Photo d'accueil : zoom sur Teddy quand
l'écran est en hauteur (téléphone), visage au tiers haut sur ordinateur.

**Pas en ligne** : le site en ligne reste `index.html` à la racine du dépôt (branche `main`).

- `npm install` puis `npm run dev` pour travailler.
- `npm run build:apercu && node scripts/make-apercu.mjs apercu.html` : aperçu en un seul fichier HTML.
- `npm run build` : version à publier (dossier `dist/`, fichiers dans `dist/app/`).

Avant de publier à la place du site actuel : reprendre les balises de `index.html` (canonical, Open Graph,
`msvalidate.01` de Bing, CSP avec formsubmit.co, données structurées), garder `google63478bbdf2082c56.html`,
le fichier IndexNow, `mentions-legales.html`, `404.html`, `sitemap.xml`, `robots.txt`.
Le formulaire n'envoie de vraies demandes que depuis `tm-coaching.github.io` (champs identiques à l'ancien site,
lus par la routine qui crée les rendez-vous).
