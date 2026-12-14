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

**En ligne depuis le 2026-12-14** (feu vert de Teddy) : la racine du dépôt (branche `main`) sert cette version.
L'ancien site (crème/rose-violet, Montserrat) reste dans l'historique git (dernier commit : c503de8).

- `npm install` puis `npm run dev` pour travailler.
- `npm run build:apercu && node scripts/make-apercu.mjs apercu.html` : aperçu en un seul fichier HTML.
- Publier : `npm run build && node scripts/make-prod.mjs`. Le script écrit `../index.html`
  (balises SEO : canonical, Open Graph, `msvalidate.01` de Bing, données structurées sans prix, CSP),
  remplace `../app/` et met la date du jour dans `../sitemap.xml`. Puis commit et push sur `main`.

Ne jamais supprimer à la racine : `google63478bbdf2082c56.html`, le fichier IndexNow
`de04e3385ec26c4988ff7fd33018730a.txt`, `mentions-legales.html`, `404.html`, `robots.txt`,
`og-image.jpg`, `apple-touch-icon.png`, `assets/` (police et style des pages annexes).
Pas de formulaire : on contacte Teddy par téléphone, WhatsApp ou email.
