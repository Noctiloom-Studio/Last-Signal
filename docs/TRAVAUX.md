# Journal des travaux — Last Signal

> Fichier partagé par les assistants (Claude, ChatGPT…) et le propriétaire. Règles : [`docs/REGLES-TRAVAIL.md`](https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/blob/main/docs/REGLES-TRAVAIL.md) du dépôt de la boutique (publier sur ordre du propriétaire, accord obligatoire pour tout ce qui touche à la sauvegarde, tests sans erreur avant toute publication). À mettre à jour **dans le même envoi** que le travail.

## En cours

Qui travaille sur quoi en ce moment. Consulter cette liste **avant de modifier un fichier**.

| Depuis | Qui | Travail | Fichiers concernés |
| --- | --- | --- | --- |
| 13 déc. 2026 | ChatGPT | LS-04E : titre Reborn, recette à poursuivre | js/titre.js, assets/title/reborn.png, docs/TRAVAUX.md |

## Erreurs remontées

Un problème trouvé : bogue, test en échec, avertissement. Le retirer (ou le passer dans le journal) une fois corrigé.

| Date | Signalé par | Problème | Comment le reproduire | État |
| --- | --- | --- | --- | --- |
| 30 nov. 2026 | Claude | Nouvelle bannière du README : `docs/banner.jpg` (2000×667, remplace `docs/banner.png`, 1,8 Mo). Documentation seule, aucune modification du jeu ni de sa sauvegarde ; `docs/` hors liste blanche de Pages | Image 2000×667 (3:1), README mis à jour | Rendu sur GitHub non vérifié (pas encore publié) |
|  |  |  |  |

## À terminer ou peaufiner

Ce qui est commencé, imparfait ou à améliorer, par ordre d'importance.

| Priorité | Sujet | Détail | Qui |
| --- | --- | --- | --- |
| 1 | Icône personnalisée | Fournir 192×192 et 512×512 (PNG) à la place de la lune provisoire (T-006) | Propriétaire |
| 2 | Lien Ko-fi discret | T-012 | À décider |
| 3 | Succès | T-028 ; accord du propriétaire requis si la sauvegarde est touchée | Claude / ChatGPT |
| 4 | ~~Tests automatiques du jeu~~ | **Fait sur `ci-tests`, à fusionner sur `main` sur ordre du propriétaire.** À améliorer plus tard : tests de l'interface (`js/ui.js`) et du rendu, impossibles sans navigateur de test | Claude |
| 5 | `graphismes.yml` | Son contrôle de périmètre (« une demande de fusion ne doit toucher que les graphismes ») est **périmé** depuis les règles du 29 nov. 2026 : à adapter ou à retirer (garder le contrôle de l'équilibrage, qui est maintenant dans `tests/jeu.test.js`) | Propriétaire valide |

## Tests

État des tests au dernier envoi. Aucun test ne doit être affaibli ou désactivé pour passer.

| Date | Commande ou contrôle | Résultat | Remarque |
| --- | --- | --- | --- |
| 29 nov. 2026 | `npm test` (`tests.yml`, branche `ci-tests`) | 12 tests au vert | Syntaxe, installation, moteur, sauvegarde (lecture seule), équilibrage, graphismes ; `graphismes.yml` reste sur les demandes de fusion |

## Journal

Une ligne par travail terminé, la plus récente en haut.

| Date | Qui | Travail | Vérifié | Non vérifié |
| --- | --- | --- | --- | --- |
| 14 déc. 2026 | ChatGPT | LS-04E : illustration approuvée sans slogan transférée via Drive, titre statique, menu natif à quatre commandes et fenêtres de code. Contrat de démarrage conservé ; aucune modification du moteur ou de la logique de sauvegarde. | Relecture statique | CI et recette visuelle à réaliser ; menu recréé en CSS, illustration cadrée au-dessus de ses boutons dessinés. |
| 14 déc. 2026 | ChatGPT | LS-04D.3 : anomalies paginées, signal centré sur l’antenne et l’émission, améliorations et règles en fenêtres, journal à défilement local, options en quatre accès. Retrait de l’affichage du numéro de version conformément aux règles. Aucun changement de logique de sauvegarde ou moteur. | Relecture statique ; CI LS-04D.2 réussie | CI, recette navigateur, confirmations et accès aux options à vérifier ; défilement local conservé pour contenus longs. |
| 14 déc. 2026 | ChatGPT | LS-04D.2 : postes paginés, détails équipage, carte et archives en fenêtres, navigation et cuve compactes, mues séparées. Aucun changement de moteur, sauvegarde ou conditions. | Relecture statique ; CI LS-04D.1 réussie | CI et recette navigateur à effectuer, défilement local conservé pour panneaux longs. |
| 13 déc. 2026 | ChatGPT | LS-04D.1 : pagination des modules, recherches et destinations ; archives scientifiques en fenêtre ; commandes de page fixes pour modules et recherche. Les coûts, effets et déverrouillages sont inchangés. | Relecture statique ; CI LS-04C réussie | CI et recette navigateur à effectuer. Défilement local des cartes longues conservé ; expéditions et autres écrans à finaliser. |
| 13 déc. 2026 | ChatGPT | LS-04C : cinq matrices SVG originales, cadre pixel à neuf zones, palette Reborn, commandes et états harmonisés ; intégration mono-CSS sans changement de moteur, sauvegarde ou build. | Relecture statique ; CI LS-04B réussie | CI du lot et recette visuelle à effectuer ; titre et pagination à suivre. |
| 13 déc. 2026 | ChatGPT | LS-04B : cockpit en grille à hauteur contrainte, état vital synthétique, détails et modules rapides en fenêtres contextuelles, briefing séparé. Aucun changement de sauvegarde ou moteur. | Relecture statique | Recette navigateur et géométrie du canvas à vérifier ; autres écrans encore défilants jusqu'à LS-04D. |
| 13 déc. 2026 | ChatGPT | LS-02/03 : menu fixe selon déverrouillages, actions compactes, jauges en deux colonnes, panneaux secondaires réduits, titre avec ARCHE-09 HD du moteur graphique. Aucun changement de sauvegarde, moteur, coûts ou workflows. | Relecture statique | Tests CI et recette navigateur à effectuer ; défilement de secours conservé pour contenus longs et petits écrans. Retour arrière par revert. |
| 13 déc. 2026 | ChatGPT | LS-01 : cadre portrait 540 px maximum, navigation basse, défilement interne, titre et fenêtres dans le cadre. Aucun changement de moteur, données, sauvegarde, assets ou workflows. | Relecture statique des modifications | Tests Node, navigateur, PWA et écrans avancés à vérifier avant validation. Retour arrière : revert du commit LS-01. |
| 30 nov. 2026 | Claude | Nouvelle bannière du README : `docs/banner.jpg` (2000×667, remplace `docs/banner.png`, 1,8 Mo). Documentation seule, aucune modification du jeu ni de sa sauvegarde ; `docs/` hors liste blanche de Pages | Image 2000×667 (3:1), README mis à jour | Rendu sur GitHub non vérifié (pas encore publié) |
| 30 nov. 2026 | Claude | Ajout du référentiel maître `docs/REFERENTIEL-LAST-SIGNAL.md` (établi le 30 nov. 2026, statuts [R]/[E]/[P]) et liens de lecture obligatoire dans `AGENTS.md` et `CLAUDE.md`. Documentation seule : **aucune modification du jeu, de sa sauvegarde ni des workflows** ; `docs/` n'est pas dans la liste blanche de Pages | Fichiers ajoutés, contenu copié tel que fourni par le propriétaire | Tests Node non exécutés (documentation seule, Node/npm indisponible dans cet environnement) ; les points [P] du référentiel restent à valider par le propriétaire |
| 29 nov. 2026 | Claude | **Workflows modifiés (annoncé ici)** : nouveau `tests.yml` (`npm test` sur toutes les branches) ; `pages.yml` : job `tests` bloquant avant la publication (`needs: tests`). **Tests créés** (`tests/jeu.test.js`, 12 tests) : syntaxe, fichiers et installation, cohérence du moteur, **sauvegarde en lecture seule** (refus des données invalides, valeurs hostiles, aller-retour, sauvegarde v2 figée), équilibrage (simulation = référence), contrats graphiques, aucune version affichée. **Aucune modification du jeu ni de sa sauvegarde** | 12 tests sur 12 au vert sur la branche `ci-tests` (commit 945e3b1) | Le blocage de `pages.yml` ne peut être éprouvé qu'après fusion sur `main` (sur ordre du propriétaire) |
| 29 nov. 2026 | Claude | Création de ce journal et des règles de travail du propriétaire | Fichier créé | |
