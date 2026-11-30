# LAST SIGNAL — Référentiel maître du jeu

**Noctiloom Studio • Document interne de conception, de production et de contrôle qualité**  
Établi le 30 novembre 2026 — état de référence : branche `main` consultée ce jour (arbre Git `4917e92dd7659bc26b46ded3640c2742597c4c20`).  
Statut : consolidation des décisions existantes et proposition de cadre complémentaire, à valider par le propriétaire.

> Ce document est destiné au propriétaire, aux développeurs et à tous les assistants IA intervenant sur Last Signal. Il vise à éviter les régressions, les changements arbitraires de direction artistique, les incohérences de gameplay et les publications non autorisées. Il n'est pas destiné aux joueurs : il contient des informations de progression et des révélations.

## 0. Mode d'emploi et autorité

Trois statuts distinguent les règles :
- **[R] Règle acquise** : décision du propriétaire, contrat de compatibilité ou consigne officielle existante à respecter.
- **[E] État constaté** : comportement ou configuration relevé dans les sources consultées ; ne constitue pas à lui seul une approbation artistique ni une preuve de fonctionnement en jeu.
- **[P] Proposition de cadre** : standard complémentaire proposé pour les travaux futurs ; à faire valider lorsqu'il introduit une décision nouvelle. Ne pas l'utiliser comme autorisation de changer le jeu.

Ordre de priorité : ordre explicite actuel du propriétaire → règles du studio du 29 novembre 2026 → contrats et décisions spécifiques à Last Signal → présent référentiel (après validation) → conventions techniques existantes. En cas de conflit, documenter la divergence et ne pas choisir arbitrairement. Les anciennes restrictions par assistant contenues dans `AGENTS.md` et certains documents sont supplantées par les règles du 29 novembre. Cela ne supprime pas les protections de la sauvegarde, de l'équilibrage et de la publication.

### Les dix lignes rouges

1. [R] Le propriétaire décide de la direction et de la mise en ligne. Aucun push sur `main`, déploiement, tag ou release sans son ordre explicite pour cette publication.
2. [R] Aucun changement de sauvegarde sans accord préalable, y compris migration, import/export, réinitialisation et synchronisation.
3. [R] Aucun changement de mécanique, de coût, de rendement ou de progression sans demande du propriétaire.
4. [R] Aucun test supprimé, affaibli, désactivé ou contourné pour faire passer une modification.
5. [R] Aucun retour des artefacts noirs, anciennes surcouches ou raccords visiblement répétitifs dans les panoramas.
6. [R] Le vaisseau reste réellement évolutif ; ses salles doivent être reconnaissables et les équipements correspondre à la partie.
7. [R] Le Spécimen est une entité extraterrestre symbiotique, jamais un humain.
8. [R] Pixel art HD net et cohérent ; aucune maquette approuvée ne doit être remplacée silencieusement par une autre interprétation.
9. [R] Français, gratuité, sobriété, Noctiloom Studio comme seul auteur, aucun numéro de version affiché au joueur, aucun secret dans le dépôt.
10. [R] Consulter et tenir à jour `docs/TRAVAUX.md` dans le même envoi que le travail ; déclarer honnêtement ce qui a été testé et ce qui ne l'a pas été.

## 1. Identité du jeu

| Attribut | Référence |
|---|---|
| Nom | Last Signal |
| Studio | Noctiloom Studio |
| Vaisseau | ARCHE-09 |
| Promesse | « Un dernier appel dans le vide. » |
| Genre | Survie spatiale incrémentale, gestion, exploration et progression par cycles |
| Univers | Science-fiction, solitude cosmique, vestiges, espoir, mystère biologique |
| Support | Navigateur, PC, mobile, tablette ; installation PWA sur la plateforme |
| Modèle | Gratuit, sans achat en argent réel, sans compte obligatoire |
| Langue | Français |
| Droits | Tous droits réservés ; dépôt public consultable, pas un logiciel libre |

[R] Le joueur commande un vaisseau perdu après un voyage qui a mal tourné, gère une économie de survie et cherche à établir un signal. Le jeu ne doit pas devenir un jeu de combat générique, un clicker sans enjeux de survie ou une simulation de pilotage au détriment de son identité sans décision explicite.

[P] Quatre piliers guident toute nouvelle fonctionnalité : **survivre** (ressources et équipage), **reconstruire** (progression visible de l'ARCHE-09), **explorer** (secteurs et phénomènes), **transmettre** (mystère et objectif à long terme). Une nouveauté doit servir au moins un pilier sans dégrader les autres.

[P] Ton narratif : grave mais pas systématiquement désespéré, évocateur, technique sans jargon gratuit. Préférer les transmissions courtes, les traces d'une civilisation, les signes de vie et le contraste entre technologie et inconnu. Ne pas révéler les étapes finales sur l'écran d'accueil ni dans le README public.

## 2. Règles de gameplay et d'équilibrage

[R] Les règles et chiffres actuels sont considérés comme la base équilibrée. `js/data.js` et `js/engine.js` font foi pour les valeurs exactes. Ce référentiel n'est pas une seconde base de données à synchroniser manuellement. Toute évolution des valeurs doit être voulue, justifiée, testée et approuvée.

### 2.1 Boucle de jeu

[E] Récupérer manuellement → construire les premiers modules → automatiser les productions → assurer les besoins vitaux et réparer la coque → scanner et rechercher → affecter l'équipage et lancer des expéditions → préparer un saut et acquérir des échos → investir dans les archives → progresser vers le Signal et les fragments. Les événements, anomalies et le Spécimen enrichissent cette boucle. Des déverrouillages conditionnels ouvrent les onglets ; ne pas tout exposer dès le début.

### 2.2 Ressources et survie

[E] Ordre canonique `DS.RES_ORDER` :

| ID | Ressource | Rôle général |
|---|---|---|
| `metal` | Métal | Construction et récupération |
| `ice` | Glace | Collecte, transformations et soutien vital |
| `energy` | Énergie | Alimentation des systèmes |
| `oxygen` | Oxygène | Survie de l'équipage |
| `food` | Vivres | Survie de l'équipage |
| `data` | Données | Recherche et technologies |
| `alloy` | Alliages | Construction avancée |

[E] Départ : 10 métal, 10 glace, 50 énergie, 120 oxygène, 90 vivres, 0 donnée et 0 alliage ; 3 membres d'équipage, capacité de base 6. Capacités initiales : énergie 100, oxygène 150, vivres 120. Consommation par membre et par seconde : 0,15 oxygène et 0,06 vivres ; usure de base de la coque 0,02 point de pourcentage par seconde. Ces nombres décrivent le code consulté, pas des objectifs de rééquilibrage.

[E] Quatre rôles : ingénieurs (métal/alliages), techniciens (énergie/glace), botanistes (oxygène/vivres), scientifiques (données). Les conditions de détresse, capacités et modificateurs restent déterminés par le moteur. Les systèmes doivent rester jouables en absence : le calcul hors ligne possède des règles propres (dont plancher de coque à 10 dans `DS.tick` hors ligne et absence de perte d'équipage via le minuteur de détresse en mode hors ligne).

### 2.3 Progression et contenu

- [E] 17 modules constructibles ; six modules de premier palier dans `DS.TIER1` (`solar`, `drone`, `collector`, `condenser`, `greenhouse`, `battery`). Les déverrouillages précis sont dans `DS.MODULES` et les recherches.
- [E] Paliers de recherches liés aux secteurs d'indices 0, 1, 3 et 5 (`DS.TIER_SECTOR`). Les jalons de niveaux de modules sont 10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000 ; ils sont distincts des paliers **visuels** 1/5/15/30 du vaisseau.
- [E] Sauts : prestige via les échos ; archives : améliorations de cycle. Le Signal ajoute un autre niveau de progression via les fragments et les améliorations de Signal. Ne pas confondre les monnaies ni leurs règles de conservation.
- [E] Antenne du Signal : fondations du pylône, réflecteur parabolique, émetteur à intrication. Le détail des coûts, prérequis, effets et resets est défini dans le moteur.
- [E] Expéditions : ceinture d'épaves, balise abandonnée, nuage organique, station déserte, coffre interstellaire, épave biologique, faille temporelle. Respecter les risques, durées et conditions existants.
- [E] Six anomalies : Nuit noire, Équipage fantôme, Coque percée, Silence radio, Pénurie, Sans les mains. Respecter les objectifs, restrictions et récompenses propres à chacune.
- [E] Événements : choix, conséquences et historique ; ils ne sont pas de simples effets visuels. Le rendu ne déclenche jamais un événement de gameplay.

[P] Toute évolution de gameplay doit fournir : problème joueur, règle actuelle, règle proposée, impact sur début/milieu/fin de partie, effets sur les cycles et le hors-ligne, risques pour sauvegarde, scénario reproductible et différence attendue dans la simulation. Une retouche graphique ne justifie jamais un changement de chiffre.

## 3. Direction artistique générale

[R] **Pixel art HD natif**, pas une illustration lisse munie d'un filtre pixelisé. Le rendu doit avoir des pixels nets, des silhouettes lisibles, des volumes cohérents et une richesse visuelle comparable entre les décors, le vaisseau, les salles et le Spécimen. Le niveau de détail ne doit jamais effacer les informations de gameplay.

### 3.1 Grammaire visuelle

| Élément | Règle |
|---|---|
| Lumière | [R] Haut gauche ; éclairages locaux cohérents avec les sources |
| Ombres | [R] Bleus profonds, bleu-gris, violets ; contours sombres sélectifs |
| Matières | [R] Métal bleuté, cuivre, panneaux, verre, énergie, tissus organiques distincts |
| Pixels | [R] Coordonnées entières au rendu, `imageSmoothingEnabled = false` sur Canvas, tramage Bayer 4×4 et rampes de couleurs limitées |
| Effets | [P] Lueurs localisées, vapeur ou particules motivées par un système réel ; éviter le bruit, les halos omniprésents et les flashs |
| Lisibilité | [P] Le joueur distingue l'ARCHE-09 en un regard, puis identifie ses salles sans dépendre de leur couleur seule |
| Échelle | [P] Cohérence de densité de pixels perçue entre les éléments d'une même scène ; aucune image floue ou suragrandie artificiellement |

### 3.2 Palette de référence (interface actuelle)

| Usage | Couleur |
|---|---|
| Vide / fond | `#050914` |
| Profondeur | `#08101F` |
| Panneaux | `#0C1628` / `#101E36` |
| Bordures | `#1F355A` / `#35598A` |
| Texte principal / secondaire | `#E8F1FF` / `#A3B6D2` |
| Cyan technique | `#46D8FF` |
| Orange / ambre | `#FF9A2E` |
| Vert positif / vitalité | `#32D874` |
| Rouge danger | `#FF4D5E` |
| Violet anomalie / technologie avancée | `#B67BFF` |
| Or / récompenses | `#FFD23A` |

[E] Les valeurs ci-dessus proviennent de `css/style.css`. Les matériaux et couleurs de secteur peuvent avoir leurs propres rampes. [P] Ne pas transformer cette palette en limite rigide pour les panoramas ; réserver les accents les plus lumineux aux éléments importants. Les dégradés CSS existants dans les panneaux ne sont pas assimilés aux dégradés flous interdits dans les sprites.

## 4. Bible des six secteurs et panoramas

### 4.1 Identités à préserver

| Secteur (ordre) | ID graphique | Signature artistique | Règle de secteur actuelle |
|---|---|---|---|
| 1. Ceinture d'Hélios | `terra` | Orange solaire, cimetière de coques, lumière chaude, ciel dégagé | Aucune particularité |
| 2. Nébuleuse de Verre | `ice` | Cyan/glace, cristaux, reflets froids | Glace ×2 ; énergie ×0,8 |
| 3. Champ des Veilleurs | `violet` | Magenta/violet, satellites abandonnés, surveillance silencieuse | Données ×2 ; transmissions plus fréquentes |
| 4. Secteur d'Orion | `mars` | Orange rouille, anciennes routes et épaves de cargos | Métal ×2 ; usure coque ×1,5 |
| 5. Nébuleuse Triskel | `gas` | Turquoise/ambre, nuage ionisé, éclairs, géante à anneaux | Alliages ×2 ; énergie ×0,6 |
| 6. Porte du Silence | `dark` | Violet profond, porte annulaire antique, monolithes à runes | Métal/données/alliages ×1,5 ; consommation ×1,3 |

[R] Hélios est une référence artistique validée : ne pas le modifier sans demande explicite. Chaque secteur garde son identité propre tout en appartenant au même univers. [E] Au-delà des six secteurs initiaux, le moteur réutilise les thèmes `ice`, `violet`, `mars`, `gas` suivant sa logique de progression. Ne pas inventer un septième thème sans demande.

### 4.2 Contrat technique constaté (corrige les anciennes consignes)

- [E] 24 fichiers de panoramas référencés : 12 tuiles de fond et 12 tuiles d'avant-plan, soit 4 PNG par thème. Le chargeur exige des dimensions natives **1440 × 640 px** pour chaque tuile. Le panorama de fond assemblé mesure **2880 × 640 px**.
- [E] Noms exacts : `assets/fond-<theme>-1.png`, `assets/fond-<theme>-2.png`, `assets/fond-<theme>-avant-1.png`, `assets/fond-<theme>-avant-2.png`.
- [E] Les fonds sont désormais concaténés directement par `chargerDecor` : **sans fondu, miroir ni calcul de raccord à chaque image**. L'ancien `assemblerPanorama` (recouvrement de 320 px) concerne la couche proche conservée pour un éventuel retour, pas le fond actuellement affiché.
- [E] `AVANT_PLANS_ACTIFS = false` dans `js/scene.js`. Les anciens rochers et surcouches ne doivent pas revenir sur les panoramas valides. Garder les 12 fichiers d'avant-plan en réserve tant qu'aucune décision contraire n'est prise.
- [E] `panoramaValide` adapte le fond à la hauteur du Canvas physique, répète l'image sur la largeur, utilise un décalage modulo la largeur affichée et arrondit les coordonnées. Vitesse actuelle du fond : 7 ; départs spécifiques par thème. Cinq voiles de scintillements légers (vitesses 2/3/5/9/14) complètent le panorama ; l'ancien avant-plan, s'il est réactivé, utilise 16.
- [R] Conserver un ciel discret durant le chargement, et un secours procédural si le PNG est indisponible ou invalide. Les décors de secours sont générés sur une grille 720 × 320 ; ne pas les superposer aux fonds HD valides. [P] Vérifier spécifiquement l'échec tardif de chargement, car le secours n'a pas été éprouvé dans cette consultation.

### 4.3 Mode opératoire : création ou correction d'un panorama

1. [R] Utiliser le panorama approuvé en référence. Produire une vraie composition adaptée à la zone du vaisseau ; ne pas découper une planche de maquettes, ni livrer une miniature agrandie.
2. [P] Construire une image cyclique de 2880 × 640, ou deux tuiles coordonnées à cette échelle. Anticiper **les deux raccords** : milieu 1→2 et fermeture 2→1. Faire correspondre matière, luminosité, structures et densité de détails. Éviter qu'une planète majeure soit coupée sans continuité.
3. [R] Privilégier la boucle infinie réelle ; ne pas masquer une mauvaise jonction par une longue transition, un miroir, une bande noire ou un fondu perceptible. Un raccord préparé dans l'image ne doit pas compromettre la netteté.
4. [P] Examiner le panorama assemblé puis une version décalée de 1440 px, comparer les pixels de chaque côté des deux jonctions et juger la continuité visuellement. Une comparaison numérique seule ne garantit pas la qualité du dessin.
5. [P] Exporter en PNG sans pertes, vérifier dimensions, décodage, opacité des fonds et transparence propre des éventuelles couches proches. Optimiser sans dégrader. L'ancien plafond de 200 Ko dans `AGENTS.md` concernait les petits sprites optionnels : son application aux grands panoramas HD doit être décidée séparément ; ne pas sacrifier l'image pour l'atteindre.
6. [R] Intégrer dans les noms de fichier existants uniquement après validation visuelle du changement ; préserver les six identités et garder les avant-plans désactivés.
7. [P] Contrôler chaque secteur en jeu : fenêtre large, écran étroit, redimensionnement, défilement et au moins deux cycles complets accélérés via un outil d'aperçu si nécessaire ; tester le mouvement réduit, le chargement et le secours. Vérifier aussi les deux raccords dans l'atelier. Fournir des captures avant/après et une preuve dynamique du bouclage (vidéo ou observation documentée).

**Refus immédiat** : ligne noire, saut, changement brusque de luminosité, couture évidente, ancien sprite parasite, fond qui ne remplit pas le Canvas, flou, obstruction de l'ARCHE-09, ou artefact alpha autour d'un objet. Ne pas corriger un symptôme en modifiant la logique de survie.

## 5. Bible du vaisseau ARCHE-09

[R] Le vaisseau doit avoir une qualité artistique au niveau des panoramas. L'ARCHE-09 reste identifiable quel que soit son niveau : profil horizontal, proue arrondie et cockpit vitré à droite, moteurs à gauche, coque métallique bleu-gris, nervures, cuivre, fenêtres et éclairages techniques. La coupe intérieure sert à comprendre la progression, pas à masquer la structure du vaisseau.

[E] Grille de salles : deux rangées, quatre colonnes minimum selon le contrat historique ; dimensions intérieures logiques 44 × 30 (`DS.SHIP_ROOM`). Le vaisseau possède une finition HD (`canvasHD`) à côté de son Canvas de base. Les positions des salles, effets et équipage demeurent exprimées dans le système de coordonnées logique. Ne pas multiplier la grille logique pour faire de la HD sans adapter et vérifier tous les contrats.

### 5.1 Les 17 salles — canon de production

Les identifiants, noms, silhouettes techniques et couleurs d'accent ci-dessous sont relevés dans `data.js` et `ship.js`. Les indications de détail et d'animation sont des **propositions de design**, pas la description d'un sprite final validé pour chacune.

| Module / ID | Salle | Accent actuel | Signature obligatoire de lecture ; détail proposé |
|---|---|---|---|
| Réacteur solaire / `solar` | `solar` | `#FFD36A` | Cœur énergétique doré ; conduits et collecteurs |
| Drone récupérateur / `drone` | `drone` | `#FFA44A` | Drones et baie de maintenance ; bras de recharge |
| Collecteur de glace / `collector` | `ice` | `#6FD8FF` | Cristaux et chambre froide ; tuyaux givrés |
| Condenseur d'oxygène / `condenser` | `oxygen` | `#5AB4FF` | Cuves sous pression ; jauges et filtration |
| Serre hydroponique / `greenhouse` | `greenhouse` | `#86E862` | Rangées de plantes ; lampes horticoles |
| Banc de batteries / `battery` | `battery` | `#FFE45A` | Cellules alignées ; câbles et charge |
| Laboratoire / `lab` | `lab` | `#7AE6FF` | Paillasse et instrumentation ; flacons et écran |
| Extracteur de métal / `extractor` | `extractor` | `#FF9450` | Presse ou extracteur ; minerai et piston |
| Fonderie orbitale / `foundry` | `foundry` | `#FF7438` | Four incandescent ; creuset et fumées |
| Module cryogénique / `cryo` | `cryo` | `#8AF4FF` | Capsules verticales ; givre et voyants |
| Essaim de nanites / `nanites` | `nanites` | `#CF8CFF` | Essaim en confinement ; cellules de réparation |
| Réseau de capteurs / `array` | `array` | `#64B8FF` | Écrans, télémétrie et oscilloscopes |
| Réacteur à fusion / `fusion` | `fusion` | `#FFF2B8` | Anneau de confinement ; noyau doré |
| Moissonneuse orbitale / `harvester` | `harvester` | `#FFB848` | Mâchoire mécanique ; bennes de récupération |
| Biodôme / `biodome` | `biodome` | `#A6F070` | Arbre ou végétation haute ; écosystème sous verre |
| Calculateur quantique / `quantum` | `quantum` | `#D896FF` | Cube de calcul ; éléments suspendus et données |
| Forge à plasma / `plasma` | `plasma` | `#FF7AD8` | Colonne de plasma ; confinement et électrodes |

[E] `empty` (accent `#2C3446`) est un emplacement vide ou inactif, pas un dix-huitième module. La vignette et la salle en coupe doivent partager la même identité.

### 5.2 Évolution visuelle

[E] `DS.shipSpec` traduit les modules construits et leur niveau en liste de salles et niveaux visuels. Seuils existants : **1, 5, 15, 30**. [P] Grille de conception pour les enrichissements futurs :

| Niveau visuel | Intention | Rendu attendu proposé |
|---|---|---|
| 0 / absent | Dormant | Emplacement sombre ou non construit, aucun équipement factice actif |
| 1–4 | Fonctionnel | Appareil principal, éclairage de base, silhouette immédiatement lisible |
| 5–14 | Amélioré | Appareils secondaires, conduites, repères lumineux |
| 15–29 | Avancé | Structure renforcée, complexité fonctionnelle supplémentaire, meilleure finition |
| 30+ | Maîtrisé | Installation riche, signature forte, animation maîtrisée ; sans rendre illisibles les autres salles |

[R] Ne pas déplacer arbitrairement les seuils existants ni confondre ces seuils avec les multiplicateurs de production. Une progression visuelle ne doit pas attribuer une fonction non acquise au joueur.

### 5.3 Correspondances externes à conserver

| Champs `shipSpec` | Origine | Manifestation visuelle |
|---|---|---|
| `rooms`, `roomTiers` | Modules et niveaux | Salles actives et paliers visuels |
| `solar`, `solarBig`, `gold` | Réacteur solaire, photovoltaïque | Ailes solaires ; taille accrue à 25 ; cadres dorés |
| `tanks` | Condenseur | Réservoirs dorsaux |
| `greenhouse`, `biodome` | Serre et biodôme | Dômes végétalisés |
| `labs`, `dish` | Laboratoire, réseau de capteurs | Observatoires, parabole |
| `chimneys` | Fonderie | Cheminées et fumées |
| `bowDrill`, `mandibles` | Extracteur, moissonneuse | Foreuse de proue, mâchoires |
| `fusion`, `batteries` | Fusion, batteries | Nacelle énergétique, blocs de cellules |
| `quantum`, `singularity`, `plasma`, `nanites` | Modules et micro-singularité | Cube holo, sphère confinée, conduits, étincelles |
| `armor`, `turrets` | Blindage réactif | Plaques à liseré orange, tourelles |
| `arm` | Bras robotisés I/II | Bras articulés |
| `hangars` | Hangars I/II/III | Baies de sondes |
| `drills` | Collecteur de glace | Forets sous la quille |
| `cargo`, `boom` | Logistique, sondes longue portée | Conteneurs, perche avant |
| `ring` | Cartographie hyperspatiale | Anneau de saut lumineux |
| `signal` | Recherche et étapes de l'antenne | Pylône, parabole, couronne émettrice |
| `cocoon` | Stade du Spécimen | Cocon organique sous la quille |
| `shield` | Archive Bouclier de phase | Bulle scintillante |
| `drones` | Drones récupérateurs | Drones en orbite |
| `jumps`, `emissions` | Sauts et émissions | Encoches de proue (affichage plafonné selon le code) |

[P] Le propriétaire valide d'abord une vue de départ et une vue avancée, puis la cohérence des 17 familles de salles. Ne pas remplacer l'ensemble du vaisseau par un seul PNG statique qui ferait disparaître ses états. Les sprites éventuels doivent rester modulaires, ancrés à leurs coordonnées, transparents et composables ; la solution procédurale existante reste le repli.

### 5.4 Recette de validation vaisseau

Dans `tools/atelier.html`, puis dans le jeu sur une partie de test isolée : vérifier vaisseau initial, milieu, fin et état maximal ; chaque salle seule et en combinaison ; niveaux 0/1/4/5/14/15/29/30 ; chaque équipement débloqué par recherche ou archive ; équipage dans les pièces actives ; détresse et faible puissance ; échelle mobile ; changements de secteur ; saut et nouveau cycle ; animations désactivées. Vérifier cadrage, chevauchements, coque, proue, moteurs, cohérence des vignettes et absence d'écriture dans l'état par le rendu.

## 6. Bible du Spécimen

[R] Créature alien symbiotique, non humaine. Évoquer une biologie inconnue, organique et cosmique ; ne pas en faire un astronaute, un humanoïde déguisé, un animal domestique réaliste ou un simple portrait humain. Le lien avec le vaisseau et l'équipage doit rester perceptible.

| Niveau | Stade existant | Effet existant | Direction visuelle proposée |
|---:|---|---|---|
| 0 | Œuf | Aucun | Membrane organique, noyau pulsant, silhouette ovale |
| 3 | Larve | Vivres consommés −25 % | Corps segmenté, filaments, mouvement discret |
| 8 | Rôdeur | Butin des expéditions ×1,5 | Appendices asymétriques, sensorialité étrangère |
| 15 | Chrysalide | Usure de coque −50 % | Cocon, carapace et tissus de protection |
| 25 | Léviathan | Échos gagnés ×1,5 | Masse sinueuse, échelle suggérée, résonance |
| 40 | Dévoreur d'étoiles | Drones et moissonneuses ×10 | Motifs cosmiques, appendices complexes, énergie contenue |
| 60 | Entité | Fragments de signal ×2 | Forme non anatomique, halo structuré, intelligence inconnue |

[E] Le moteur détermine les stades avec `DS.SPEC_STAGES` ; `DS.drawSpecimen(ctx, 128, 128, niveau, temps, immobile)` assure le rendu de la cuve ; le stade influence également le cocon du vaisseau. [P] Préserver une filiation visuelle entre les sept formes (motif, matière, couleur ou pulsation commune), tout en faisant évoluer nettement les silhouettes. Ne pas dévoiler les stades non découverts. Tester les sept seuils et le mode immobile.

## 7. Interface, typographie et expérience joueur

[E] L'interface utilise Tektur pour les titres et commandes typées (`--font-px`) et Chakra Petch pour les textes (`--font-ui`), avec polices système en secours. Les polices distantes ne sont pas indispensables au fonctionnement hors ligne. [R] La typographie et les couleurs ne doivent pas changer sans justification ; toute nouvelle police doit respecter ses droits d'utilisation.

[E] Onglets : Vaisseau, Modules, Recherche, Équipage, Expéditions, Navigation, Spécimen, Anomalies, Signal, Journal, Options. Plusieurs sont conditionnels : préserver les déverrouillages. Le poste de commandement, la barre de ressources, les états vitaux et les actions principales restent prioritaires.

[P] Standards d'interface :
- Hiérarchiser l'information par importance et pas par quantité de décoration. Les valeurs critiques et actions disponibles restent faciles à repérer.
- Garder le texte français lisible en situation réelle, éviter les capitales partout, les polices pixel illisibles dans les paragraphes et les animations qui gênent la lecture.
- États d'une action : disponible, indisponible, sélectionnée, réussie, en erreur ; ne jamais dépendre uniquement de la couleur. Coûts et conséquences visibles avant action quand ils existent.
- Préserver navigation clavier, focus visible, contrastes et fonctionnement tactile. Cible tactile recommandée 44 × 44 px quand possible ; vérifier au minimum 360 px, tablette et écran de bureau. Ne pas masquer des commandes nécessaires pour gagner de la place.
- Respecter `prefers-reduced-motion` et l'option du joueur. Les mouvements purement décoratifs peuvent s'arrêter, sans arrêter la simulation.
- L'écran-titre doit conserver lisibilité, choix de reprise/nouvelle partie/import selon les conditions existantes ; ne pas écrire dans l'état de jeu depuis le décor de titre.

[R] L'interface est sobre ; pas de publicité intrusive, de monétisation ajoutée, de collecte personnelle ou d'obligation de connexion sans accord. Un éventuel lien Ko-fi reste une décision en attente, pas une fonctionnalité à intégrer d'office.

## 8. Architecture et contrats techniques

[R] Conserver la source jouable directement via `index.html`, sans dépendance de production, étape de compilation imposée ou service graphique externe obligatoire. Le build de distribution est distinct. JavaScript et Canvas restent le socle actuel ; pas de migration de framework opportuniste.

| Fichier | Responsabilité |
|---|---|
| `js/data.js` | Définitions, nombres, textes, identifiants et contenu |
| `js/engine.js` | Simulation, règles, actions, progression, sérialisation et validation |
| `js/main.js` | Démarrage, cadence, sauvegarde locale, intégration conditionnelle distante |
| `js/ui.js`, `css/style.css`, `index.html` | Interface, interactions, mise en page, chargement des scripts |
| `js/titre.js` | Écran-titre et décor, orchestration via callbacks |
| `js/pixelforge.js` | Primitives, matériaux, ombrage et tramage |
| `js/sprites.js` | Icônes et outils de dessin partagés |
| `js/ship.js` | Salles, coque, spécification et animations |
| `js/scene.js` | Secteurs, Canvas, panoramas, planètes et Spécimen |
| `assets/` | PNG locaux ; chemins relatifs |
| `tests/jeu.test.js`, `tools/` | Tests, simulation, atelier, mesures, build |
| `manifest.webmanifest`, `sw.js`, `noctiloom-pwa.js`, `icons/` | Installation et fonctionnement hors ligne |
| `docs/`, `AGENTS.md`, `CLAUDE.md` | Références, contrats et coordination |

### 8.1 Contrats de rendu à ne pas casser

- [R] `DS.Forge(w,h)` ; formes `rect`, `cylV`, `cylH`, `ellipse`, `poly`, `shape`, `line`, `px`, `iso` ; `render(options)` renvoie un Canvas avec 1 px de contour. `DS.makeRamp`, `DS.ramp`, `DS.forgeBayer` et les matériaux existants restent disponibles.
- [R] `DS.spriteURL(nom)` retourne une URL de sprite 34 × 34 (32 × 32 + contour) ; `DS.icon(nom, classe)`, `DS.SPRITE_NAMES`, `DS.spriteTools`, `DS.crystal` sont maintenus.
- [R] `DS.ROOMS` conserve `light`, `dark`, `kind`, `glow` pour chaque ID ; `DS.roomURL(salle)`, `DS.drawRoom(F,x,y,w,h,salle,graine)`, `DS.SHIP_ROOM`, `DS.shipSpec(s)`, `DS.shipKey(spec)` restent compatibles.
- [R] `DS.buildShip(spec)` renvoie au minimum `canvas, W, H, bx, by, bodyW, bodyH, engines[], lights[], rooms[], flick[], fx{}`. [E] `canvasHD` existe également. Maintenir coordonnées de l'équipage, `fx.drones`, `fx.shield` et `DS.drawShipFX(ctx,vaisseau,x,y,t,etat,immobile,premierPlan)`.
- [R] `new DS.Scene(canvas)` expose `setState`, `frame`, `burst`, `toLogical`, `cv`, `W`, `H`, `reduced`. `burst` accepte `metal`, `ice`, `data`, `hull`, `oxygen`, `jump` et ignore les autres types sans erreur. `DS.drawPlanet`, `DS.planetURL`, `DS.drawSpecimen` restent disponibles.
- [R] L'objet de partie `s` est **en lecture seule pour le rendu**. Pas de mutation, pas de `DS.gain`, `DS.buyModule`, `DS.tick`, `DS.emit` depuis un dessin. La logique temporelle et la logique visuelle restent séparées.

### 8.2 Les 36 icônes à conserver

`alloy`, `anomaly`, `antenna`, `check`, `clock`, `cloud`, `crew`, `cryo`, `data`, `debris`, `echo`, `energy`, `flask`, `food`, `fragment`, `gear`, `heart`, `hull`, `ice`, `journal`, `lock`, `mail`, `map`, `metal`, `oxygen`, `pickaxe`, `planet`, `play`, `radar`, `scan`, `ship`, `specimen`, `star`, `target`, `tools`, `wrench`.

[R] Grille de base 32 × 32 ; contours et silhouettes distinctes ; lisibilité en réduction (18–26 px, suivant le contexte). Une icône de ressource doit conserver le même sens dans le HUD, les coûts et le journal.

### 8.3 Performance et compatibilité

| Opération | Budget historique à viser |
|---|---:|
| `Scene.frame(dt)` | < 2 ms/image |
| `DS.buildShip(spec)` | < 100 ms/reconstruction |
| Génération du fond procédural | < 500 ms/changement de secteur |

[R] Ces budgets issus des consignes historiques sont des cibles, pas des mesures actuelles. [E] `main.js` limite la cadence de rendu (seuil 1/32 s) et évite de dessiner quand l'onglet est caché. Préserver la boucle de simulation indépendante. [P] Mettre les sprites et panoramas en cache, reconstruire uniquement si la description du vaisseau change, éviter lectures de pixels et allocations lourdes à chaque image, contrôler sur mobile. Les anciens timings ne doivent pas être présentés comme une mesure de la version actuelle.

## 9. Sauvegardes, sécurité et distribution

### 9.1 Sanctuaire de sauvegarde

[R] Toute modification de la sauvegarde exige l'accord préalable du propriétaire. Décrire précisément les champs affectés, la compatibilité, les risques et le retour arrière. Ne jamais tester avec une vraie sauvegarde personnelle sans autorisation ; utiliser une copie ou un profil isolé.

[E] Stockage local : clé `dernier-signal-save`. `DS.serialize` exclut les champs commençant par `_` ; `DS.sanitize` valide les données à l'import et au chargement ; `DS.newState`, `DS.tick`, `DS.offline` participent aux contrats de progression. `main.js` expose export et import en code Base64 de JSON et une intégration distante conditionnelle à `window.claude`. La version navigateur ne doit pas exiger ce service. La présence de cette intégration dans le code ne prouve pas qu'une sauvegarde distante est active sur Pages.

[R] Ne pas changer le format, la clé, les champs persistants, l'horodatage, la migration, la logique de reprise, le choix local/distant, le mécanisme de reset ou d'import/export sans accord. Aucun effacement de stockage comme correctif par défaut. Ne pas enregistrer de données personnelles supplémentaires sans décision explicite. Respecter les tests des données invalides, hostiles, de l'aller-retour et d'une sauvegarde historique v2.

### 9.2 Publication et PWA

- [E] Pages publie sur `https://noctiloom-studio.github.io/Last-Signal/` depuis `main`. Le workflow a également un déclenchement manuel. Dans les deux cas, ordre explicite requis. La publication dépend du job `tests`.
- [E] Liste blanche de Pages : `index.html`, `manifest.webmanifest`, `sw.js`, `noctiloom-pwa.js`, `css/`, `js/`, `assets/`, `icons/`. Les nouveaux fichiers de jeu à la racine exigent une vérification de cette liste. Le présent document interne ne doit pas être ajouté à la sortie publique du jeu.
- [R] Chemins relatifs, car le jeu est servi sous `/Last-Signal/`. Conserver les liens vers manifest et script PWA dans `index.html`.
- [E] PWA : nom de cache propre au jeu (`JEU = 'last-signal'`), réseau prioritaire et cache en secours. Ne jamais purger les caches d'autres jeux du studio. Ne pas promettre un fonctionnement hors ligne complet dès la première installation sans test.
- [E] `npm run build` produit `dist/` minifié et obfusqué pour un hébergement distinct ; le build de Pages est la source. Vérifier séparément les deux modes lorsque concernés. Ne jamais versionner `dist/` ni `node_modules/`.
- [R] La licence et les crédits restent conformes ; pas de ressource piratée, de pack commercial non autorisé ou de clé/API privée dans les sources. [P] Noter la provenance et le statut des droits de chaque nouvel asset ; pour les assets générés, conserver le prompt, les références autorisées et la décision de validation dans les notes internes.

## 10. Processus de travail — propriétaire, Claude, ChatGPT et autres IA

### Avant toute modification

1. Lire les règles globales, `AGENTS.md`, `CLAUDE.md`, `docs/TRAVAUX.md` et le référentiel ; vérifier la branche et le dernier état pertinent du dépôt. Consulter le `TODO.md` de la plateforme si le chantier touche la boutique ou l'installation.
2. Vérifier les travaux en cours et réserver la tâche : date, assistant, objet, fichiers. Éviter de travailler sur les mêmes fichiers qu'un autre agent ; résoudre les conflits sans écrasement.
3. Identifier le périmètre : rendu, interface, contenu, moteur, sauvegarde, distribution. Signaler les risques et obtenir les accords obligatoires avant d'intervenir. Annoncer toute modification de workflow dans le journal avant de la faire.
4. Pour une refonte visuelle, proposer une référence concrète avant/après avec le vrai cadrage du jeu. Demander validation de l'orientation avant de généraliser aux six secteurs ou aux 17 salles.

### Pendant

5. Travailler sur `dev` ou une branche dédiée, en petits commits cohérents. Préférer une correction minimale et traçable à une réécriture sans rapport. Ne pas renommer les IDs, API, clés ou fichiers utilisés sans raison et plan de compatibilité.
6. Suivre la demande : un bug de raccord ne doit pas devenir une refonte du HUD, une retouche de typo ne doit pas modifier l'économie. Ne pas dégrader les assets déjà approuvés.
7. Ajouter un test de régression adapté à une correction lorsque possible. Préserver le fichier de simulation de référence pour une modification hors gameplay. Pour un rééquilibrage explicitement autorisé, documenter les différences et faire approuver la nouvelle référence ; ne pas l'actualiser simplement pour faire passer les tests.

### Livraison

8. Exécuter les contrôles applicables de la section 11. Relire le diff, vérifier qu'il n'y a pas de changements parasites, de secrets ou de fichiers générés. Se synchroniser avant d'envoyer (`git pull --rebase`, après avoir protégé les travaux locaux) ; ne jamais écraser le travail d'autrui.
9. Mettre à jour `docs/TRAVAUX.md` dans le même envoi. Commit et commentaires en français. Décrire l'objet, les fichiers, tests, preuves, limites, risques et retour arrière.
10. Le travail de développement peut être envoyé sur `dev`. **Aucune mise en ligne** sans ordre explicite distinct du propriétaire. Pas de réécriture d'historique sans son accord explicite et sauvegarde préalable. Ne jamais présenter une modification locale ou un commit sur `dev` comme un déploiement réalisé.

### Format de compte rendu recommandé [P]

```text
Objet : ...
Branche / commit : ...
Ce qui a changé : ...
Ce qui n'a pas changé (mécaniques, sauvegarde, etc.) : ...
Fichiers concernés : ...
Tests exécutés et résultats : ...
Contrôles visuels / captures : ...
Non vérifié / risques / décisions nécessaires : ...
Retour arrière : ...
Publication : non effectuée / effectuée sur ordre explicite, preuve ...
```

## 11. Recette et critères de livraison

### 11.1 Contrôles automatisés

```sh
npm test                         # exécute les tests déclarés dans tests/
npm run simulation                # simulation 0.75 3, à comparer à la référence
node tools/verifier-graphismes.js  # contrôle historique : voir réserve ci-dessous
npm run build                    # lorsque la distribution est concernée
```

[E] La lecture de `tests/jeu.test.js` fait apparaître 13 déclarations `test(...)` : syntaxe ; références locales HTML ; références CSS ; manifeste et PWA ; liste de publication et dépendance aux tests ; absence de version affichée ; cohérence d'une longue simulation ; rejet des sauvegardes invalides ; normalisation de valeurs hostiles ; aller-retour ; compatibilité sauvegarde v2 ; égalité de la simulation et contrats graphiques. Le journal du 29 novembre rapporte 12 tests au vert sur `ci-tests` ; le nombre diffère des 13 déclarations relevées sur `main`, à confirmer par une exécution réelle. Les sources et le workflow correspondants sont présents sur `main` lors de la consultation ; aucun test n'a été exécuté pour produire ce document.

**Réserve :** `graphismes.yml` et `verifier-graphismes.js` portent encore un contrôle de périmètre ancien. Ils ne doivent pas être utilisés comme justification pour interdire les nouveaux périmètres autorisés, ni supprimés silencieusement. Leur adaptation est en attente d'une décision du propriétaire. Conserver les protections de simulation et de contrats. Les tests Node ne remplacent pas une recette visuelle en navigateur.

### 11.2 Matrice de recette manuelle [P]

| Contrôle | Critère d'acceptation |
|---|---|
| Démarrage neuf et reprise | Pas d'erreur console ; choix corrects ; progression attendue |
| Récupération et construction | Actions visibles, coûts et gains conformes, module ajouté au vaisseau |
| Survie et équipage | Ressources, détresse, réparation, affectations et jauges cohérentes |
| Recherche et déverrouillage | Pas d'onglet prématuré, conditions conformes, équipements visibles |
| Expédition / événement / anomalie | Actions, conséquences et historique conformes |
| Saut / Signal | Progression, reset et éléments visuels cohérents avec le moteur |
| Sauvegarde de test et reprise | Pas de perte de progression ; import/export existant fonctionnel si concerné |
| Hors ligne | Reprise conforme, absence de dépendance bloquante, PWA sans erreur si concernée |
| Six secteurs | Plein cadre, deux jonctions chacune, cycles complets, aucune surcouche parasite |
| Vaisseau | 17 salles et état vide, paliers visuels, ajouts, lisibilité à toutes tailles |
| Spécimen | Sept formes, cohérence alien, cuve et cocon, stades verrouillés |
| Icônes / HUD | Lecture à 18–34 px ; légendes, unités et couleurs cohérentes |
| Accessibilité | Clavier, tactile, focus, contraste, mouvement réduit |
| Performance | `tools/perfs.html`, scène et reconstruction, mobile, pas de ralentissement notable |
| Publication | Tests GitHub verts, chemin de base correct, liste blanche, accord explicite |

[P] Toute anomalie bloquante empêche de déclarer la tâche prête à publier. Un manque de navigateur ou d'appareil de test doit être déclaré explicitement : « non vérifié » n'est pas « conforme ». Une capture fixe ne valide pas une boucle animée. Une maquette ne prouve pas une intégration.

## 12. Historique des décisions et pièges à éviter

| Situation remontée lors des travaux précédents | Décision / protection |
|---|---|
| Fonds issus de planches, résolution insuffisante, cadrage incomplet | Réimaginer à la taille réelle, HD natif, plein cadre |
| Hélios approuvé comme référence | Préserver son identité ; demander avant de le retoucher |
| Pixels noirs et artefacts d'affichage | Diagnostic par désactivation des avant-plans ; disparition signalée par le propriétaire ; conserver la désactivation actuelle |
| Fonds dont la boucle restait visible | Priorité à une véritable boucle infinie ; raccord préparé dans les assets, concaténation directe dans le code actuel |
| Vaisseau moins détaillé que les panoramas | Monter le niveau artistique sans perdre son caractère modulaire |
| Salles génériques ou peu identifiables | 17 identités fonctionnelles, silhouettes distinctes, niveaux visuels et ajouts externes |
| Spécimen interprété comme humain | Entité alien symbiotique, sept stades |
| Anciennes zones réservées à Claude/ChatGPT | Règles du 29 novembre : périmètre ouvert, protections transversales maintenues |
| Risque de publication non souhaitée | `main` et Pages seulement sur ordre explicite ; développement séparé |

## 13. Points à décider et limites de la consolidation

- **Documentation** : aligner `AGENTS.md`, `CLAUDE.md`, `docs/NOCTILOOM-PLATEFORME.md` et ce référentiel sur les nouvelles règles et la réalité de `scene.js`. Ne pas supprimer les protections techniques anciennes sous prétexte d'obsolescence du périmètre.
- **Graphismes** : ne pas réactiver les premiers plans sans demande et preuve de correction ; valider en navigateur la continuité des six panoramas et la qualité des 17 salles. Le code confirme les paliers et la finition HD, mais la qualité graphique réelle n'a pas été inspectée ici image par image.
- **Plateforme** : icônes PWA personnalisées 192 × 192 et 512 × 512 encore signalées provisoires dans le journal ; lien Ko-fi discret à décider ; succès à décider, avec accord sauvegarde si nécessaire ; contrôles navigateur à étendre.
- **CI** : ancien contrôle de périmètre à adapter ou retirer sur décision ; conserver tous les tests utiles. Le journal mentionne encore une fusion de `ci-tests` à effectuer, tandis que les fichiers de tests et le job de publication sont présents sur `main` : état de coordination à clarifier, sans conclure qu'une nouvelle publication a été autorisée.
- **Secours et PWA** : vérifier les échecs tardifs d'images, la restauration hors ligne, l'installation et les polices ; aucune promesse de mode hors ligne complet au premier lancement sans preuve.
- **Nouvelles propositions** : objectifs d'accessibilité, preuve dynamique de boucle, registre de provenance, détails des paliers visuels et signatures enrichies du Spécimen sont des recommandations de production à valider. Aucun nouveau coût, niveau, nom de module ou effet de gameplay n'a été créé par ce document.

## 14. Sources de référence et maintenance

Sources internes consultées le 30 novembre 2026 :

- [Règles de travail du studio, 29 novembre 2026](https://github.com/Noctiloom-Studio/Noctiloom-Studio.github.io/blob/main/docs/REGLES-TRAVAIL.md)
- [Dépôt Last Signal](https://github.com/Noctiloom-Studio/Last-Signal) : [README](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/README.md), [AGENTS.md](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/AGENTS.md), [CLAUDE.md](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/CLAUDE.md), [journal des travaux](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/docs/TRAVAUX.md), [plateforme](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/docs/NOCTILOOM-PLATEFORME.md).
- Sources de jeu examinées : [data.js](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/js/data.js), [engine.js](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/js/engine.js), [scene.js](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/js/scene.js), [ship.js](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/js/ship.js), [main.js](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/js/main.js), [titre.js](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/js/titre.js), [style.css](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/css/style.css), [sw.js](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/sw.js).
- Contrôles : [tests du jeu](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/tests/jeu.test.js), [package.json](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/package.json), [workflow Pages](https://github.com/Noctiloom-Studio/Last-Signal/blob/main/.github/workflows/pages.yml).
- Historique des échanges du projet : travaux graphiques des 26 et 29 octobre et du 3 novembre 2026 (résumés accessibles : HD, cadrage, raccords, avant-plans, vaisseau, salles et Spécimen). Les planches originales et la bible détaillée antérieure des salles n'étaient pas accessibles pour une comparaison directe.

[P] Emplacement recommandé après validation : `docs/REFERENTIEL-LAST-SIGNAL.md`. Ajouter un lien de lecture obligatoire dans `AGENTS.md` et `CLAUDE.md` sur la branche de développement, puis tenir ce document à jour uniquement lorsqu'une règle ou une décision de conception change. Le journal `TRAVAUX.md` conserve les tâches et résultats, tandis que le référentiel fixe le cadre durable. Aucune modification du dépôt n'a été réalisée lors de la création de ce fichier.

---

**Noctiloom Studio — Last Signal**  
*Un dernier appel dans le vide.*
