/* Succès de la bibliothèque Noctiloom, calculés sans modifier la partie.
   Identifiants immuables : docs/SUCCES.md. Aucun accès direct au stockage du profil. */
'use strict';
(function (DS) {
  const GAME = 'last-signal';
  const acquis = objets => Object.values(objets || {}).filter(v => v === true).length;
  const types = s => DS.MODULES.filter(m => (s.mods?.[m.id] || 0) > 0).length;
  const niveaux = s => DS.MODULES.reduce((n,m) => n + (s.mods?.[m.id] || 0), 0);
  const conditions = [
    ["premier-scan", "Un écho dans le vide", s => s.flags?.scanned === true],
    ["premier-module", "Les premiers boulons", s => types(s) >= 1],
    ["dix-niveaux", "Chantier orbital", s => niveaux(s) >= 10],
    ["cinq-modules", "Vaisseau polyvalent", s => types(s) >= 5],
    ["arche-complete", "L’ARCHE-09", s => types(s) >= 17],
    ["premiere-recherche", "Étincelle de génie", s => acquis(s.research) >= 1],
    ["dix-recherches", "Archives du bord", s => acquis(s.research) >= 10],
    ["vingt-recherches", "Ingénierie stellaire", s => acquis(s.research) >= 20],
    ["equipage-six", "Tous à bord", s => s.crew?.total >= 6],
    ["premiere-affectation", "À son poste", s => Object.values(s.crew?.roles || {}).some(n => n > 0)],
    ["premiere-expedition", "Au-delà des hublots", s => s.stats?.exps >= 1],
    ["dix-expeditions", "Explorateur des débris", s => s.stats?.exps >= 10],
    ["mille-recuperations", "Mains de l’ARCHE", s => s.stats?.clicks >= 1000],
    ["premier-saut", "Un autre horizon", s => s.stats?.jumps >= 1],
    ["sixieme-secteur", "Aux confins du cosmos", s => Math.max(s.sector || 0, s.stats?.maxSector || 0) >= 5],
    ["dix-sauts", "Voyage sans fin", s => s.stats?.jumps >= 10],
    ["specimen", "Le passager inattendu", s => s.specimen?.found === true],
    ["nourrir-specimen", "Symbiose", s => s.stats?.fed >= 1],
    ["specimen-15", "Éveil", s => s.specimen?.found === true && s.specimen.level >= 15],
    ["premiere-anomalie", "Au mépris du vide", s => acquis(s.anomaly?.done) >= 1],
    ["six-anomalies", "Le vide apprivoisé", s => acquis(s.anomaly?.done) >= 6],
    ["premier-signal", "Quelqu’un écoute", s => s.signal?.emissions >= 1],
    ["dernier-signal", "Le Dernier Signal", s => s.signal?.won === true]
  ];
  DS.succesAcquis = function (s) {
    if (!s || typeof s !== 'object') return [];
    return conditions.filter(([, , condition]) => condition(s)).map(([id,titre]) => ({id,titre}));
  };
  // Aucun déblocage sur les aperçus, ateliers ou installations d'un autre domaine.
  DS.partageSuccesAutorise = loc => !!loc &&
    loc.origin === 'https://noctiloom-studio.github.io' &&
    ['/Last-Signal','/Last-Signal/','/Last-Signal/index.html'].includes(loc.pathname);
  DS.verifierSucces = function (s, profil) {
    if (typeof profil?.debloquer !== 'function') return [];
    const nouveaux = [];
    try {
      const connus = typeof profil.succes === 'function' ? profil.succes(GAME) : {};
      for (const {id,titre} of DS.succesAcquis(s)) {
        if (!connus?.[id] && profil.debloquer(GAME,id) === true) nouveaux.push(titre);
      }
    } catch (e) { /* La plateforme est facultative ; le jeu reste utilisable. */ }
    return nouveaux;
  };
})(window.DS);
