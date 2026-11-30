# Consignes pour Claude — Last Signal

Jeu incrémental de survie spatiale en français (l'ARCHE-09, perdue dans le silence), jouable en ouvrant `index.html`. Lire d'abord `AGENTS.md`, `docs/REFERENTIEL-LAST-SIGNAL.md` (lecture obligatoire) puis `docs/TRAVAUX.md`.

## Règles
- Le propriétaire est le donneur d'ordre : **aucune publication sans son ordre explicite**.
- **Sauvegarde** : le moteur expose `DS.sanitize`, `DS.serialize`, `DS.newState`, `DS.tick`, `DS.offline`. Toute modification du format ou des clés de sauvegarde exige l'accord préalable du propriétaire.
- Tests : `node --test tests/*.test.js` (12 tests, `tests/jeu.test.js`) via `.github/workflows/tests.yml` ; `pages.yml` ne publie que si les tests passent. Ne jamais affaiblir un test.
- Tout en français ; « Noctiloom Studio » seul auteur ; aucun numéro de version affiché ; interface sobre ; aucun secret.

## Particularités
- Les mécaniques sont terminées et équilibrées : ne pas modifier règles ni chiffres sans demande.
- Les graphismes sont générés par code (pixelforge) : conserver cette approche, sans quota ni service externe.
- `.github/workflows/graphismes.yml` et `tools/verifier-graphismes.js` (contrôle de périmètre) sont obsolètes depuis les nouvelles règles : décision en attente du propriétaire ; annoncer toute modification de workflow dans `docs/TRAVAUX.md` avant de la faire.
- `pages.yml` copie une liste blanche de fichiers : tout nouveau fichier du jeu doit y être ajouté pour être en ligne.

## À la fin de chaque travail
Mettre à jour `docs/TRAVAUX.md` dans le même envoi (vérifié / non vérifié).
