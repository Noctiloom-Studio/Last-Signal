# Last Signal sur la plateforme Noctiloom Studio

Last Signal est publié dans la boutique de **Noctiloom Studio** : https://noctiloom-studio.github.io/Last-Signal/

Le fonctionnement complet de la plateforme est décrit dans le dépôt de la boutique :
https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/blob/main/docs/FONCTIONNEMENT.md

## Fichiers ajoutés pour l'installation (propriétaire uniquement)

| Fichier | Rôle |
| --- | --- |
| `manifest.webmanifest` | Nom, couleurs et icônes de l'application installée |
| `icons/icon-192.png`, `icons/icon-512.png` | Icônes de l'application (provisoires) |
| `sw.js` | Mode hors-ligne : réseau d'abord, cache en secours. La constante `JEU` reste `last-signal`. Seule `VERSION` peut changer |
| `noctiloom-pwa.js` | Bouton « Installer le jeu » |

Ces fichiers ne font **pas** partie du périmètre graphique : ne les modifiez pas. Dans `index.html`, deux lignes les relient au jeu : `<link rel="manifest" href="manifest.webmanifest">` dans `<head>` et `<script src="noctiloom-pwa.js" defer></script>` après `js/main.js`. Ne les retirez pas.

## Règles à respecter

1. **Chemins relatifs uniquement** : le jeu est servi sous `/Last-Signal/`.
2. **Publication par liste blanche** : `.github/workflows/pages.yml` ne publie que `index.html`, `manifest.webmanifest`, `sw.js`, `noctiloom-pwa.js`, `css/`, `js/`, `assets/` et `icons/`. **Tout nouveau fichier ou dossier à la racine doit être ajouté aux lignes `cp` de ce workflow**, sinon il n'est pas en ligne. Les nouveaux fichiers dans `js/` et `assets/` sont déjà couverts.
3. **Langue** : commentaires de code, messages de commit et documentation en français.

## Problèmes constatés

- **Icônes provisoires** : `icons/` contient une simple lune violette générée automatiquement. À remplacer par une vraie icône du jeu (192×192 et 512×512, PNG).
- **Polices Google** : elles viennent d'un CDN et ne sont pas disponibles hors-ligne. Le jeu utilise alors des polices de remplacement. Pour un mode hors-ligne complet, il faudrait les héberger dans le dépôt (évolution à décider par le propriétaire).
- **Build `dist/`** (`tools/build.js`, pour itch.io) : à vérifier, il ne contient peut-être pas les fichiers d'installation, qui n'ont de sens que sur GitHub Pages.
- **Sauvegarde** : elle est stockée dans le navigateur et liée à l'adresse du site. Un joueur qui avait une sauvegarde sur l'ancienne adresse du jeu ne la retrouve pas sur la nouvelle. Vérifier si le jeu propose un export de sauvegarde.
- **Ancienne adresse du jeu** : l'ancien site (avant le passage dans l'organisation du studio) ne fonctionne plus. Les liens du `README.md` et de `LICENSE` ont été mis à jour ; les liens partagés ailleurs (Discord, réseaux) sont à remplacer.
- **Signature** : seul **Noctiloom Studio** doit apparaître comme auteur dans les fichiers (`LICENSE`, `README.md`, `package.json`, documentation).

## Optimisations possibles

- Précharger les fichiers essentiels dans `sw.js` pour un mode hors-ligne complet dès l'installation.
- Monter la version des actions GitHub (`actions/checkout`) : Node.js 20 est signalé comme obsolète.
