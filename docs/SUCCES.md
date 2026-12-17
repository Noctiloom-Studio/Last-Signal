# Succès Last Signal — Noctiloom Studio

Proposition préparée le 17 décembre 2026 à la demande du propriétaire (Nexus #33).
Les 23 identifiants sont stables. Aucun compteur, mécanisme ou format de sauvegarde ajouté.
Un succès ne s'efface pas avec un saut ou une nouvelle traversée. Les conditions déjà satisfaites sont reconnues à la reprise ; l'historique ancien non représenté dans l'état actuel ne peut pas être reconstitué.
Les succès secrets utilisent le champ `secret` du catalogue. Les aperçus ne débloquent rien sur la production.
Le module commun partage les succès avec la bibliothèque sur la même origine ; le compte Firebase de la bibliothèque assure sa synchronisation habituelle lors de son ouverture.

| ID | Titre | Description | Secret | Condition dans l'état |
| --- | --- | --- | --- | --- |
| premier-scan | Un écho dans le vide | Effectuez votre premier scan. | Non | `s.flags?.scanned === true` |
| premier-module | Les premiers boulons | Installez un premier module. | Non | `types(s) >= 1` |
| dix-niveaux | Chantier orbital | Cumulez 10 niveaux de modules en une traversée. | Non | `niveaux(s) >= 10` |
| cinq-modules | Vaisseau polyvalent | Installez 5 types de modules différents. | Non | `types(s) >= 5` |
| arche-complete | L’ARCHE-09 | Installez les 17 types de modules. | Non | `types(s) >= 17` |
| premiere-recherche | Étincelle de génie | Terminez une première recherche. | Non | `acquis(s.research) >= 1` |
| dix-recherches | Archives du bord | Terminez 10 recherches. | Non | `acquis(s.research) >= 10` |
| vingt-recherches | Ingénierie stellaire | Terminez 20 recherches. | Non | `acquis(s.research) >= 20` |
| equipage-six | Tous à bord | Atteignez un équipage de 6 membres. | Non | `s.crew?.total >= 6` |
| premiere-affectation | À son poste | Affectez un membre de l’équipage à un métier. | Non | `Object.values(s.crew?.roles \|\| {}).some(n => n > 0)` |
| premiere-expedition | Au-delà des hublots | Réussissez votre première expédition. | Non | `s.stats?.exps >= 1` |
| dix-expeditions | Explorateur des débris | Réussissez 10 expéditions. | Non | `s.stats?.exps >= 10` |
| mille-recuperations | Mains de l’ARCHE | Effectuez 1 000 récupérations manuelles de métal ou de glace. | Non | `s.stats?.clicks >= 1000` |
| premier-saut | Un autre horizon | Effectuez votre premier saut hyperspatial. | Non | `s.stats?.jumps >= 1` |
| sixieme-secteur | Aux confins du cosmos | Atteignez le sixième secteur. | Non | `Math.max(s.sector \|\| 0, s.stats?.maxSector \|\| 0) >= 5` |
| dix-sauts | Voyage sans fin | Effectuez 10 sauts hyperspatiaux. | Non | `s.stats?.jumps >= 10` |
| specimen | Le passager inattendu | Découvrez le Spécimen. | Oui | `s.specimen?.found === true` |
| nourrir-specimen | Symbiose | Nourrissez le Spécimen pour la première fois. | Oui | `s.stats?.fed >= 1` |
| specimen-15 | Éveil | Atteignez le niveau 15 du Spécimen. | Oui | `s.specimen?.found === true && s.specimen.level >= 15` |
| premiere-anomalie | Au mépris du vide | Terminez une anomalie. | Non | `acquis(s.anomaly?.done) >= 1` |
| six-anomalies | Le vide apprivoisé | Terminez les 6 anomalies. | Non | `acquis(s.anomaly?.done) >= 6` |
| premier-signal | Quelqu’un écoute | Émettez un premier Signal. | Non | `s.signal?.emissions >= 1` |
| dernier-signal | Le Dernier Signal | Transmettez le Dernier Signal. | Oui | `s.signal?.won === true` |

## Déclaration pour catalog.json

```json
[
  {
    "id": "premier-scan",
    "titre": "Un écho dans le vide",
    "description": "Effectuez votre premier scan.",
    "secret": false
  },
  {
    "id": "premier-module",
    "titre": "Les premiers boulons",
    "description": "Installez un premier module.",
    "secret": false
  },
  {
    "id": "dix-niveaux",
    "titre": "Chantier orbital",
    "description": "Cumulez 10 niveaux de modules en une traversée.",
    "secret": false
  },
  {
    "id": "cinq-modules",
    "titre": "Vaisseau polyvalent",
    "description": "Installez 5 types de modules différents.",
    "secret": false
  },
  {
    "id": "arche-complete",
    "titre": "L’ARCHE-09",
    "description": "Installez les 17 types de modules.",
    "secret": false
  },
  {
    "id": "premiere-recherche",
    "titre": "Étincelle de génie",
    "description": "Terminez une première recherche.",
    "secret": false
  },
  {
    "id": "dix-recherches",
    "titre": "Archives du bord",
    "description": "Terminez 10 recherches.",
    "secret": false
  },
  {
    "id": "vingt-recherches",
    "titre": "Ingénierie stellaire",
    "description": "Terminez 20 recherches.",
    "secret": false
  },
  {
    "id": "equipage-six",
    "titre": "Tous à bord",
    "description": "Atteignez un équipage de 6 membres.",
    "secret": false
  },
  {
    "id": "premiere-affectation",
    "titre": "À son poste",
    "description": "Affectez un membre de l’équipage à un métier.",
    "secret": false
  },
  {
    "id": "premiere-expedition",
    "titre": "Au-delà des hublots",
    "description": "Réussissez votre première expédition.",
    "secret": false
  },
  {
    "id": "dix-expeditions",
    "titre": "Explorateur des débris",
    "description": "Réussissez 10 expéditions.",
    "secret": false
  },
  {
    "id": "mille-recuperations",
    "titre": "Mains de l’ARCHE",
    "description": "Effectuez 1 000 récupérations manuelles de métal ou de glace.",
    "secret": false
  },
  {
    "id": "premier-saut",
    "titre": "Un autre horizon",
    "description": "Effectuez votre premier saut hyperspatial.",
    "secret": false
  },
  {
    "id": "sixieme-secteur",
    "titre": "Aux confins du cosmos",
    "description": "Atteignez le sixième secteur.",
    "secret": false
  },
  {
    "id": "dix-sauts",
    "titre": "Voyage sans fin",
    "description": "Effectuez 10 sauts hyperspatiaux.",
    "secret": false
  },
  {
    "id": "specimen",
    "titre": "Le passager inattendu",
    "description": "Découvrez le Spécimen.",
    "secret": true
  },
  {
    "id": "nourrir-specimen",
    "titre": "Symbiose",
    "description": "Nourrissez le Spécimen pour la première fois.",
    "secret": true
  },
  {
    "id": "specimen-15",
    "titre": "Éveil",
    "description": "Atteignez le niveau 15 du Spécimen.",
    "secret": true
  },
  {
    "id": "premiere-anomalie",
    "titre": "Au mépris du vide",
    "description": "Terminez une anomalie.",
    "secret": false
  },
  {
    "id": "six-anomalies",
    "titre": "Le vide apprivoisé",
    "description": "Terminez les 6 anomalies.",
    "secret": false
  },
  {
    "id": "premier-signal",
    "titre": "Quelqu’un écoute",
    "description": "Émettez un premier Signal.",
    "secret": false
  },
  {
    "id": "dernier-signal",
    "titre": "Le Dernier Signal",
    "description": "Transmettez le Dernier Signal.",
    "secret": true
  }
]
```
