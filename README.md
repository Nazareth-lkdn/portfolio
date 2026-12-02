# Portfolio — Nazareth MIDZRATO

Site portfolio statique et bilingue (FR / EN) : parcours, compétences, réalisations et projets de conception mécanique (CAO).
Il est publié avec **GitHub Pages**, sans serveur ni base de données : les visiteurs consultent le site, rien n'est modifiable depuis l'extérieur.

## Structure

```
.
├── index.html               # Page unique du site
├── assets/
│   ├── css/style.css        # Styles (thème clair / sombre, responsive)
│   └── js/main.js           # Langue, thème, animations, galerie, vidéos, formulaire (FormSubmit)
├── CNAME                    # Domaine personnalisé : nazareth.midz.fr
├── docs/
│   ├── cv-nazareth-midzrato.pdf       # CV (FR)
│   ├── resume-nazareth-midzrato.pdf   # Resume (EN)
│   └── certificates/                  # Certificats et attestations (PDF)
└── projects/
    └── NN-nom-du-projet/
        ├── images/          # Rendus (.jpg, max 1600 px)
        ├── docs/            # Plans et vues (.pdf)
        └── videos/          # Animations / simulations (.mp4 lues sur le site)
```

## Conventions

- Dossiers et fichiers en `kebab-case`, en minuscules, sans espaces ni accents.
- Projets numérotés `01-` à `NN-` dans l'ordre d'affichage.
- Images web en JPG, 1600 px de large au maximum.
- Aucun secret (`.env`, clés) dans le dépôt : voir `.gitignore`.

## Ajouter un projet

1. Créer `projects/09-nom-du-projet/images/` et y mettre les rendus.
2. Dans `index.html`, section `#cad`, copier un bloc `<article class="work">` et adapter :
   `data-gallery` (liste des images séparées par des espaces), l'image de couverture, les titres FR / EN.

## Aperçu en local

Ouvrir `index.html` dans un navigateur, ou lancer un petit serveur :

```powershell
python -m http.server 8000
```

## Ajouter un certificat

1. Copier le PDF dans `docs/certificates/` avec un nom en `kebab-case`.
2. Dans `index.html`, section `#certifications`, copier un bloc `<a class="cert">` et adapter.

## Publication (GitHub Pages + domaine nazareth.midz.fr)

1. Dépôt → **Settings → Pages** → *Deploy from a branch* → `main` / `(root)`.
2. DNS Hostinger de `midz.fr` : enregistrement **CNAME** `nazareth` → `nazareth-lkdn.github.io`.
3. **Settings → Pages → Custom domain** : `nazareth.midz.fr`, puis cocher **Enforce HTTPS** quand le certificat est prêt.
