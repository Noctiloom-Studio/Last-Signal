/* Le plein écran doit être demandé pendant un geste de l’utilisateur.
   Une sortie native reste toujours possible. Seul un nouvel appui relance la demande. */
'use strict';
(function (DS) {
  const page = document.documentElement;
  const jeu = document.getElementById('game-shell');
  const panneau = document.getElementById('plein-ecran');
  const message = panneau.querySelector('p');
  const reprise = panneau.querySelector('button');
  const retour = panneau.querySelector('.retour');
  const ouvrir = panneau.querySelector('a');
  const plein = matchMedia('(display-mode: fullscreen)');
  const autonome = matchMedia('(display-mode: standalone)');
  const demander = page.requestFullscreen || page.webkitRequestFullscreen;
  const possible = demander && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);
  let attente = null;
  let enJeu = false;
  let annulable = false;
  let precedent = null;

  function actif() {
    return document.fullscreenElement || document.webkitFullscreenElement || plein.matches ||
      navigator.standalone || (autonome.matches && !possible);
  }

  function masquer() {
    jeu.inert = false;
    panneau.hidden = true;
    if (precedent?.isConnected) precedent.focus({ preventScroll: true });
    precedent = null;
  }

  function afficher(refus = false) {
    if (panneau.hidden) precedent = document.activeElement;
    jeu.inert = true;
    panneau.hidden = false;
    reprise.hidden = !possible;
    ouvrir.hidden = window.self === window.top || (possible && !refus);
    reprise.textContent = enJeu ? 'Reprendre en plein écran' : 'Activer le plein écran';
    retour.textContent = annulable ? 'Annuler' : 'Retour au titre';
    if (!ouvrir.hidden) {
      ouvrir.href = location.href;
      message.textContent = 'Ouvrez Last Signal dans un onglet séparé pour autoriser le plein écran.';
    } else if (!possible && (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))) {
      message.textContent = 'Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ». Lancez ensuite Last Signal depuis son icône.';
    } else if (!possible) {
      message.textContent = 'Ce navigateur bloque le plein écran. Ouvrez le jeu dans un navigateur compatible ou lancez l’application installée.';
    } else if (refus) {
      message.textContent = 'Le navigateur a refusé le plein écran. Vérifiez les autorisations du site puis réessayez.';
    } else {
      message.textContent = 'Last Signal se joue en plein écran.';
    }
    panneau.querySelector('button:not([hidden]), a:not([hidden])').focus({ preventScroll: true });
  }

  function synchroniser() {
    if (!attente && !enJeu) return;
    const pleinEcran = !!actif();
    jeu.classList.toggle('en-plein-ecran', pleinEcran);
    if (!pleinEcran) { afficher(); return; }
    masquer();
    const entrer = attente;
    attente = null;
    enJeu = true;
    annulable = false;
    entrer?.();
  }

  function refus() {
    if (!actif() && (attente || enJeu)) afficher(true);
  }

  function activer() {
    if (actif() || !possible) { synchroniser(); return; }
    try {
      const requete = page.requestFullscreen
        ? page.requestFullscreen({ navigationUI: 'hide' })
        : page.webkitRequestFullscreen();
      // Les versions préfixées signalent le résultat uniquement par événement.
      requete?.then(synchroniser, refus);
    } catch { refus(); }
  }

  reprise.onclick = activer;
  retour.onclick = () => {
    if (!annulable) { location.reload(); return; }
    attente = null;
    masquer();
  };
  document.addEventListener('fullscreenchange', synchroniser);
  document.addEventListener('webkitfullscreenchange', synchroniser);
  document.addEventListener('webkitfullscreenerror', refus);
  plein.addEventListener?.('change', synchroniser);
  window.addEventListener('pageshow', ev => { if (ev.persisted) synchroniser(); });
  DS.pleinEcran = {
    jouer(entrer, geste = true) {
      if (attente || enJeu) return;
      attente = entrer;
      annulable = geste;
      if (geste) activer();
      else synchroniser();
    }
  };
})(window.DS);
