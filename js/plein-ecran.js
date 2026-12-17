/* Plein écran facultatif, comme dans Aetherium : uniquement sur un appui.
   L'entrée en partie et la sortie native ne dépendent jamais du plein écran. */
'use strict';
(function (DS) {
  const page = document.documentElement;
  const jeu = document.getElementById('game-shell');
  const autonome = matchMedia('(display-mode: standalone)');
  const plein = matchMedia('(display-mode: fullscreen)');
  const boutons = new Set();
  let entre = false, enCours = false;
  const natif = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const installe = () => autonome.matches || navigator.standalone === true || (plein.matches && !natif());
  const demande = () => page.requestFullscreen || page.webkitRequestFullscreen;
  const sortie = () => document.exitFullscreen || document.webkitExitFullscreen;
  const possible = () => !!demande() && !!sortie() &&
    (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);
  function synchroniser() {
    const actif = natif();
    jeu.classList.toggle('en-plein-ecran', actif || installe());
    for (const b of boutons) {
      b.hidden = !actif && (installe() || !possible());
      const label = actif ? 'Quitter le plein écran' : 'Passer en plein écran';
      b.setAttribute('aria-pressed', String(actif));
      b.setAttribute('aria-label', label);
      b.title = label;
      b.classList.toggle('is-exiting', actif);
    }
  }
  function signaler() {
    const message = 'Le navigateur n’a pas autorisé le changement de plein écran. Vous pouvez continuer à jouer.';
    const titre = document.getElementById('ls-titre');
    const info = document.getElementById('titre-plein-ecran-info');
    if (titre && !titre.hidden && info) {
      info.textContent = message;
      info.hidden = false;
    } else DS.emit?.('toast', message, 'alert');
  }
  function basculer() {
    if (enCours || (!natif() && (installe() || !possible()))) return;
    const quitter = natif();
    const operation = quitter ? sortie() : demande();
    if (!operation) return;
    enCours = true;
    try {
      // Appel immédiat, pendant le geste utilisateur (y compris Safari préfixé).
      const resultat = quitter ? operation.call(document) :
        (page.requestFullscreen ? operation.call(page, { navigationUI: 'hide' }) : operation.call(page));
      if (resultat && typeof resultat.then === 'function') {
        resultat.then(() => { enCours = false; synchroniser(); },
          () => { enCours = false; synchroniser(); signaler(); });
      } else {
        // Les API préfixées peuvent ne renvoyer aucune promesse.
        enCours = false;
        synchroniser();
      }
    } catch { enCours = false; synchroniser(); signaler(); }
  }
  function lier(b) {
    if (!b || boutons.has(b)) return;
    boutons.add(b);
    b.addEventListener('click', basculer);
    synchroniser();
  }
  for (const event of ['fullscreenchange', 'webkitfullscreenchange']) {
    document.addEventListener(event, synchroniser);
  }
  for (const event of ['fullscreenerror', 'webkitfullscreenerror']) {
    document.addEventListener(event, () => { enCours = false; synchroniser(); });
  }
  for (const mq of [autonome, plein]) {
    if (mq.addEventListener) mq.addEventListener('change', synchroniser);
    else mq.addListener?.(synchroniser);
  }
  window.addEventListener('pageshow', synchroniser);
  lier(document.getElementById('immersive-toggle'));
  DS.pleinEcran = {
    lier,
    jouer(entrer) {
      // Contrat de démarrage conservé : aucune demande implicite ni relance.
      if (entre) return;
      entre = true;
      synchroniser();
      entrer();
    }
  };
})(window.DS);
