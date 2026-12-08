# Refonte TM Coaching (React + Vite + TypeScript + Tailwind)

Nouvelle version du site, faite sur le modèle de prompt envoyé par Teddy le 2026-12-07
(écran de chargement 0 à 100, barre du haut fixe, sections plein écran en cartes arrondies,
photo partagée entre les cartes, apparition en cascade, noir et blanc, police Open Sauce One).

2026-12-08 : après une version « un message par écran » (761f903), Teddy a demandé la mise en page du
2026-12-07 « en plus épuré », sans aucun prix (f0272d1), puis : photo d'accueil recadrée, partie
« Suivi à distance » retirée, plus de formulaire. Version actuelle : accueil (barres + « Coach sportif »),
le coach et les formules, puis un écran « Appelle-moi » avec le numéro en très grand, WhatsApp et email.
Le défilement se cale sur chaque section. Plus de FormSubmit : la routine des RDV n'a plus rien à lire,
et la CSP n'a plus besoin de formsubmit.co.

**Pas en ligne** : le site en ligne reste `index.html` à la racine du dépôt (branche `main`).

- `npm install` puis `npm run dev` pour travailler.
- `npm run build:apercu && node scripts/make-apercu.mjs apercu.html` : aperçu en un seul fichier HTML.
- `npm run build` : version à publier (dossier `dist/`, fichiers dans `dist/app/`).

Avant de publier à la place du site actuel : reprendre les balises de `index.html` (canonical, Open Graph,
`msvalidate.01` de Bing, CSP avec formsubmit.co, données structurées), garder `google63478bbdf2082c56.html`,
le fichier IndexNow, `mentions-legales.html`, `404.html`, `sitemap.xml`, `robots.txt`.
Pas de formulaire : on contacte Teddy par téléphone, WhatsApp ou email.
