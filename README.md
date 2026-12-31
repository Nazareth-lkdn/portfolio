# Portfolio — Nazareth MIDZRATO

Site statique bilingue (français à la racine, anglais sous `/en/`), construit avec [Eleventy](https://www.11ty.dev/) et publié par GitHub Pages sur https://nazareth.midz.fr.
Chaque envoi sur la branche `main` publie le site (`.github/workflows/deploy.yml`).

## Construire en local

```powershell
npm ci
npx @11ty/eleventy
```

Le site est généré dans `_site/`.

## Où modifier quoi

| Contenu | Fichier |
|---|---|
| Activités visibles ou masquées | `src/_data/activities.json` |
| Accueil | `src/_data/home.json` |
| Expertises et offres liées | `src/_data/pillars.json`, `src/_data/offers.json` |
| Parcours, diplômes, certificats | `src/_data/career.json` |
| Études de cas | `src/_data/cases.json` |
| Carrousel, galerie de l'accueil, bandeau | `src/_data/slides.json` |
| CV (deux versions, deux langues) | `src/_data/cv.json` |
| Coordonnées, menus, zones | `src/_data/site.json` |
| Clé du formulaire de contact (Web3Forms, clé publique) | `formKey` dans `src/_data/site.json` |
| Pages | `src/fr/`, `src/en/` |
| Gabarits et styles | `src/_includes/`, `src/assets/css/site.css` |

## Masquer ou réactiver une activité

Dans `src/_data/activities.json`, passer `"visible"` à `true` ou `false`, puis reconstruire.

Le réglage agit sur l'accueil, la page Activités et sa description, le contact, l'à-propos, l'engagement et le parcours. Le logo d'une activité masquée n'est pas publié. Les textes restent dans le fichier.

- `level` : `main` (activité principale) ou `secondary`.
- `parent` : si l'activité parente est visible, son nom précède celui de l'activité.
- Nouvelle activité : copier un bloc, avec un `id` unique, `url`, `host`, `logo` et les textes `fr` et `en`.
- Texte lié à une activité dans `career.json` : `{ "act": "midz-sensors", "t": "le texte" }`.

## Régénérer les CV en PDF

Les PDF sont l'impression des pages `/cv/`, `/cv/capteurs-metrologie/`, `/en/resume/` et `/en/resume/sensors-metrology/`. Après une modification, imprimer chaque page en PDF (A4, sans en-tête ni pied de page) et remplacer le fichier dans `src/docs/`.

## Conventions

- Dossiers et fichiers en `kebab-case`, sans espaces ni accents.
- Pas de style en ligne : la politique de sécurité (CSP) du site le bloque.
- Aucun secret dans le dépôt.
