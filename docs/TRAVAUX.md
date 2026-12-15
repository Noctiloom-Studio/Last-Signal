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
| 5 | `graphismes.yml` | Son contrôle de périmètre (« une demande de fusion ne doit toucher que les graphismes ») est **périmé** depuis les règles du 29 nov. 2026 : à adapter ou à retirer (garder le contrôle de l'équilibrage, qui est maintenant dans `tests/jeu.test.js`) | **Décidé le 15 déc. 2026** : périmètre retiré de `tools/verifier-graphismes.js` (voir Journal) ; `graphismes.yml` inchangé, il exécute ce script | Fait |
| 6 | Cadrage des fonds (LS-05) | La scène est désormais plus haute sur téléphone portrait (rapport 1,2 à 2,3 selon l’écran) : le panorama, mis à la hauteur du canvas, apparaît un peu plus agrandi. À valider visuellement sur les six secteurs, Hélios compris, avant publication | Propriétaire |
| 7 | Disposition sur ordinateur (décision LS-01) | Sur grand écran le jeu reste une colonne portrait de 540 px. Une disposition large (scène + colonne d’état) est possible mais remet en cause LS-01 : décision du propriétaire attendue | Propriétaire |

## Tests

État des tests au dernier envoi. Aucun test ne doit être affaibli ou désactivé pour passer.

| Date | Commande ou contrôle | Résultat | Remarque |
| --- | --- | --- | --- |
| 15 déc. 2026 | `npm test` en local (branche `dev`) | 16 tests au vert | 13 existants + 3 d’ergonomie LS-05 ; `tools/verifier-graphismes.js` échoue toujours sur son contrôle de périmètre périmé (voir « À terminer » nº 5), sans lien avec ce lot |
| 29 nov. 2026 | `npm test` (`tests.yml`, branche `ci-tests`) | 12 tests au vert | Syntaxe, installation, moteur, sauvegarde (lecture seule), équilibrage, graphismes ; `graphismes.yml` reste sur les demandes de fusion |

## Journal

Une ligne par travail terminé, la plus récente en haut.

| Date | Qui | Travail | Vérifié | Non vérifié |
| --- | --- | --- | --- | --- |
| 15 déc. 2026 | Claude | LS-05 : ergonomie complète de l’interface. Bouton « + » de l’équipage rétabli (règle `min-width` trop large) ; défilement de secours des écrans à zones réservées (l’écran Équipage n’était plus utilisable à 360×640) ; mode paysage compact en deux colonnes (la scène du vaisseau disparaissait) ; scène qui épouse sa zone (`DS.Scene.setAspect`, plus de bandes noires, clics corrigés pour `object-fit`) ; barre de ressources équilibrée (5 → 3+2, 7 → 4+3) ; notifications sous la barre du haut, dédoublonnées, sans capter les touches ; fenêtres avec arrière-plan inerte et `aria-describedby` ; noms accessibles des actions avec leur état ; menu « Autres systèmes » fermé par un appui extérieur ; flèches du clavier et balayage pour les pages ; raccourcis visibles au clavier ; textes ≥ 10,5 px et cibles de 44 px ; libellés « Par niveau : » et icônes de coûts des bannières corrigés. **Aucun changement de moteur, de règles, de chiffres ni de sauvegarde** ; 3 tests d’ergonomie ajoutés, aucun affaibli. | 16 tests sur 16 au vert (`npm test`) ; recette Chromium (volet du navigateur) sur sauvegarde de test isolée : 360×640, 390×780, 667×375, 1366×768 ; cockpit, équipage, modules, fenêtre modale, notifications | CI GitHub ; Safari/iOS et Firefox ; écrans Recherche, Spécimen, Signal, Journal, Options en paysage ; lecteur d’écran réel ; balayage tactile sur un vrai appareil ; cadrage des six panoramas avec la scène plus haute (voir ci-dessous). Retour arrière : revert du commit LS-05. |
| 15 déc. 2026 | Claude | LS-06 : catalogues compacts en format mobile. Les pages Modules, Recherche et Anomalies affichent autant de cartes que la hauteur le permet (2 sur 390×844, 1 sur 360×640) au lieu d’une seule carte et d’un grand vide ; le compteur devient « 1–2 / 14 », les flèches avancent du nombre de cartes affichées. Sous-titre des catalogues retiré et sélecteur de quantité placé sur la ligne du titre. Expéditions : bannière des hangars compacte sur petit écran, bouton « Lancer l’expédition » visible sans défiler à 360×640. **Interface seulement : ni moteur, ni règles, ni chiffres, ni sauvegarde.** | 17 tests sur 17 au vert ; recette Chromium à 390×844 et 360×640 sur sauvegarde de test (Modules, Recherche, Anomalies, Expéditions, Équipage, Navigation, Spécimen, Options) | CI GitHub ; Safari/iOS ; vrai téléphone ; écrans en paysage. Retour arrière : revert du commit LS-06. |
| 15 déc. 2026 | Claude | LS-07 : paysage téléphone. Les cartes de catalogue (modules, recherche, expéditions, anomalies) passent sur deux colonnes (contenu à gauche, coût et bouton d’action à droite) : le bouton « Installer » n’était plus visible à 667×375 ; titre d’écran masqué en paysage (répété par la barre du bas) et titre « Destinations » masqué pour que « Lancer l’expédition » reste visible. **Interface seulement : ni moteur, ni règles, ni chiffres, ni sauvegarde.** | 18 tests sur 18 au vert ; recette Chromium à 667×375 : Modules, Recherche, Équipage, Expéditions, Anomalies, Navigation, Spécimen, Journal, Options | CI GitHub ; Safari/iOS ; vrai téléphone ; Navigation et Spécimen défilent en paysage (action « Initier le saut » sous le pli). Retour arrière : revert du commit LS-07. |
| 15 déc. 2026 | Claude | Contrôle des graphismes : retrait du contrôle de périmètre périmé dans `tools/verifier-graphismes.js`, **sur décision du propriétaire** (point 5 de « À terminer »). Les fichiers modifiés sont seulement listés. **Conservés et toujours bloquants** : syntaxe des scripts, simulation d’équilibrage identique à `tools/simulation-reference.txt`, 20 fonctions graphiques, 36 icônes, 18 salles. `.github/workflows/graphismes.yml` n’est pas modifié. | Contrôle rejoué en local contre `main` : au vert ; contre-épreuve : un coût modifié dans `js/data.js` le fait échouer (« une mécanique a été modifiée »), puis restauré ; `npm test` 18/18 | Passage au vert de la PR 17 sur GitHub. Retour arrière : revert du commit. |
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
