# Last Signal — intégration du compte Noctiloom

**Plan validé par le propriétaire le 17 décembre 2026. Implémentation de recette : [jeu b8b6404](https://github.com/Noctiloom-Studio/Last-Signal/commit/b8b6404801e37955c5cbc64aa8cc259ddb2585cf), [plateforme 17074d7](https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/commit/17074d74dd5af1d8359cb8c579d445b1073b59af). 46 tests verts sur la branche de recette ; le propriétaire autorise ensuite explicitement la promotion evo/dev/main. La liaison reste volontaire. La recette Firebase réelle demeure ouverte et n’est pas réputée réussie.**
Suivi : [Nexus #33](https://github.com/Noctiloom-Studio/Noctiloom-Nexus/issues/33), T-028 du tableau de coordination.

## État constaté

- La version EVO publiée (`45cf4cd`) utilise la clé locale `dernier-signal-save`, le format `v: 2` et les fonctions `DS.serialize` / `DS.sanitize`. L'export et l'import par code existent.
- L'adaptateur cloud historique dans `js/main.js` dépend de `window.claude`, pas du compte Noctiloom de la bibliothèque.
- Le compte commun utilise Firebase Auth (Google) et Firestore. Le contrat `NoctiloomCompte.partie.lire/ecrire(jeu)` existe ; les règles versionnées limitent `parties/{uid}/jeux/{jeu}` au propriétaire et à un contenu texte de 900 000 caractères maximum. Les règles effectivement publiées ne sont pas vérifiées.
- Aetherium utilise déjà le compte et un mécanisme de choix en cas de divergence. Last Signal doit reprendre ses principes, pas créer un second projet Firebase.

## Contrat proposé

1. **Conserver strictement le format et la clé existants**, les coûts, le moteur, les codes d'export/import et le fonctionnement local sans compte. Ajouter uniquement un adaptateur de synchronisation et deux repères séparés, un marqueur de liaison et une copie de secours avant restauration distante. Ne pas modifier le gameplay.
2. **Liaison facultative** à un compte Noctiloom connecté depuis la bibliothèque. Identifier `last-signal` ; transmettre un document contenant la partie sérialisée avec son intégrité vérifiée et une révision d'échange. Aucune clé secrète ou donnée de profil supplémentaire dans la partie.
3. Avant le premier envoi, lire et valider le contenu distant. Afficher les résumés (secteur, sauts, Signal, date) des deux parties si elles diffèrent. Si le compte est vide, demander la liaison et le premier envoi. Jamais de remplacement silencieux ni d'envoi d'une partie locale vierge sur un compte déjà rempli.
4. Si le joueur choisit la partie distante, sauvegarder les octets locaux originaux avant d'installer la partie validée. Si la copie ou la validation échoue, ne rien remplacer. Prévoir une restauration de secours et conserver l'export par code. Si la partie distante est invalide, afficher l'erreur sans l'écraser.
5. Pour les échanges suivants, associer le repère à l'UID du compte, à la révision distante et à une empreinte du dernier état commun. Si seul cet appareil a changé, envoyer à débit borné (par exemple une fois par minute) ; si le compte a changé, demander le choix. L'horloge seule n'est pas une preuve de fraîcheur.
6. Éviter la course entre deux appareils : écriture conditionnelle par transaction Firestore sur la révision attendue, sans modifier le schéma `{contenu, maj}`. Le module commun actuel fait un `setDoc` simple ; prévoir une méthode additive, non régressive pour Aetherium. Vérifier l'UID au lancement et à la fin de chaque opération ; annuler les opérations obsolètes après changement de compte. Ne jamais associer silencieusement la partie liée au compte A au compte B.
7. Hors ligne, conserver la partie locale et son export ; pause des envois après refus ou conflit. Protection contre les onglets concurrents, taille maximale avant écriture, aucun envoi à partir d'une prévisualisation, aucun effacement sur déconnexion. Les succès restent gérés par le module commun.
8. Ne pas assouplir les règles Firestore. Vérifier leur version déployée et l'effacement des parties lors de la suppression du compte ; si une modification est nécessaire, la soumettre au propriétaire avant publication.

## Recette obligatoire

- Sauvegarde existante, import/export historiques, premier compte vide et premier compte déjà rempli.
- Deux appareils concurrents, conflit, copie de secours puis restauration, échec de stockage local, sauvegarde distante endommagée, quota/refus réseau, connexion perdue et retour hors ligne.
- Deux comptes sur un même navigateur, changement pendant une opération, déconnexion/reconnexion et accès interdit aux parties d'un autre UID.
- Vérification des succès existants et rétroactifs sur la bibliothèque, sans doublons.
- Tests automatiques sur dev et recette Firebase réelle avec comptes de test autorisés avant toute promotion.

**Risque principal :** une restauration ou un envoi mal arbitré peut perdre de la progression ou associer une partie au mauvais compte. Le plan ci-dessus évite l'écrasement automatique et protège la récupération. Aucun changement de sauvegarde ni publication n'est effectué par cette proposition.
