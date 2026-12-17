/* Last Signal — démarrage, boucle de jeu et sauvegardes. */
'use strict';
(function (DS) {
  const KEY = 'dernier-signal-save';
  const ui = DS.ui;
  let s = null;
  const stockage = { getItem:k=>window.localStorage.getItem(k), setItem:(k,v)=>window.localStorage.setItem(k,v) };
  const locale = DS.creerPartieLocale(stockage);
  const compte = window.NoctiloomCompte;
  const compteAutorise = () => DS.partageSuccesAutorise?.(window.location) && !window.claude?.hot;
  let dernierControleSucces = 0;
  function controleSucces(force = false) {
    if (!s || !DS.partageSuccesAutorise?.(window.location) || window.claude?.hot) return;
    const liaison = locale.marker();
    if (compteAutorise() && compte?.etat?.().pret === false) return;
    if (liaison && compte?.partie?.identite?.()?.uid !== liaison.uid) return;
    const maintenant = Date.now();
    if (!force && maintenant - dernierControleSucces < 1000) return;
    dernierControleSucces = maintenant;
    const nouveaux = DS.verifierSucces(s, window.NoctiloomProfil);
    if (nouveaux.length === 1) DS.emit('toast', 'Succès débloqué : ' + nouveaux[0], 'gold');
    else if (nouveaux.length > 1) DS.emit('toast', nouveaux.length + ' succès débloqués dans votre bibliothèque Noctiloom.', 'gold');
  }

  // ------------------------------------------------------------------ sauvegarde locale
  function readLocal() { return locale.state; }
  let averti = false;
  function writeLocal() {
    if (!s) return false;
    s.savedAt = Date.now();
    try { locale.write(s); ui.lastSave = Date.now(); averti = false; return true; }
    catch (e) {
      if (!averti) { averti = true; DS.emit('toast', e.message + ' Exportez votre partie.', 'error'); }
      return false;
    }
  }
  DS.save = function (manual) {
    const ok = writeLocal();
    if (ok) cloudSave(!!manual);
    if (manual) DS.emit('toast', ok ? 'Partie sauvegardée.' : 'Sauvegarde non enregistrée : exportez votre code.', ok ? 'good' : 'error');
    return ok;
  };
  DS.exportCode = function () {
    s.savedAt = Date.now();
    return btoa(unescape(encodeURIComponent(DS.serialize(s))));
  };
  DS.importCode = function (code) {
    const str = decodeURIComponent(escape(atob(String(code).trim())));
    return DS.sanitize(JSON.parse(str));
  };
  function afficherPartie(next) {
    s = next;
    ui.tab = 'ship';
    ui.init(s);
    ui.lastSave = Date.now();
    lastTick = Date.now();
  }
  DS.replaceState = function (next, msg) {
    try {
      if (cloud.busy) throw Error('Synchronisation en cours : réessayez après la fin.');
      if (!cloud.suspendre()) throw Error('Impossible de suspendre la liaison au compte.');
      next.savedAt = Date.now();
      locale.write(next,{replace:true,protect:true});
      afficherPartie(next);
      if (msg) DS.emit('toast', msg, 'good');
      return true;
    } catch(e) { DS.emit('toast', e.message + ' Partie originale conservée.', 'error'); return false; }
  };
  DS.resetGame = function () {
    const fresh = DS.newState();
    DS.log(fresh, 'ARCHE-09 en ligne. Balise de détresse émise. Personne ne répond.', 'alert', 'antenna');
    DS.replaceState(fresh, 'Nouvelle partie commencée.');
  };

  // ------------------------------------------------------------------ compte Noctiloom
  const cloud = DS.creerSauvegardeCompte({
    api: compte?.partie,local:locale,
    snapshot:()=>writeLocal()?locale.raw:null,
    install:next=>{
      next.savedAt=Date.now();
      locale.write(next,{replace:true,protect:true});
      afficherPartie(next);
    },
    notify:(status,msg)=>{
      ui.cloud=status;
      if(msg) DS.emit('toast',msg,'alert');
    }
  });
  function cloudInit(){ if(compteAutorise()) compte?.init?.(); }
  function cloudSave(manuel=false){
    if(!compteAutorise())return;
    if(manuel && compte?.partie?.identite?.() && ['liaison','attention'].includes(cloud.status)){
      void DS.cloudManage();
      return;
    }
    void cloud.automatique(manuel);
  }
  let signalementLiaison = '';
  function actualiserCompte(){
    if(!compteAutorise())return;
    cloud.actualiserIdentite();
    const identite=compte?.partie?.identite?.();
    if(!identite){signalementLiaison='';return;}
    if(cloud.status==='liaison' && signalementLiaison!==identite.uid){
      signalementLiaison=identite.uid;
      DS.emit('toast','Compte Noctiloom détecté. Options → Sauvegarde → Gérer pour lier ou reprendre votre partie.','good');
    }
    if(cloud.status==='verification')void cloud.automatique();
  }
  const resumePartie = state => 'Secteur ' + (state.sector+1) + ' · ' + state.stats.jumps + ' sauts · ' + state.signal.emissions + ' signaux · ' + new Date(state.savedAt).toLocaleString('fr-FR');
  let gestionCompte=false;
  async function ouvrirCompte(){
    const res=await compte?.partie?.preparer?.();
    if(!res?.ok){
      DS.emit('toast','Impossible de vérifier le compte Noctiloom. Vérifiez votre connexion internet.','alert');return false;
    }
    if(res.identite)return true;
    ui.modal({tag:'COMPTE NOCTILOOM',title:'Connectez votre compte',icon:'cloud',
      body:'<p>Connectez-vous avec le même compte Google que dans la bibliothèque. Votre partie reste sur cet appareil.</p><p><a class="btn" href="../#/profil" target="_blank" rel="noopener">Ouvrir mon profil Noctiloom</a></p>',
      actions:[{label:'Se connecter avec Google',cls:'green',fn:()=>{
        // Le clic explicite conserve le geste utilisateur nécessaire à la fenêtre Google.
        compte.connecter().then(r=>{if(r?.ok)void DS.cloudManage();else DS.emit('toast','Connexion Google impossible ou annulée. La partie locale est conservée.','alert');});
      }},{label:'Fermer',cls:'dark'}]});
    return false;
  }
  DS.cloudManage = async function(){
    if(!compteAutorise()){DS.emit('toast','Compte indisponible dans cet aperçu.','alert');return;}
    if(gestionCompte||cloud.busy)return;
    gestionCompte=true;
    try{
      if(!await ouvrirCompte())return;
    const p=await cloud.inspecter();
    if(!p)return;
    const actions=[{label:p.distant?'Garder la partie de cet appareil':'Lier et envoyer cette partie',cls:'green',
      fn:()=>{void cloud.choisir('local').then(ok=>{if(ok)DS.emit('toast','Partie enregistrée sur votre compte Noctiloom.','good');});}}];
    if(p.distant)actions.push({label:'Reprendre la partie du compte',cls:'orange',fn:()=>{void cloud.choisir('distant').then(ok=>{if(ok)DS.emit('toast','Partie du compte reprise. Copie locale de secours conservée si disponible.','good');});}});
    actions.push({label:'Annuler',cls:'dark'});
    ui.modal({tag:'SAUVEGARDE CLOUD',title:'Choisissez votre partie',icon:'cloud',
      body:'<p><b>Cet appareil :</b> '+resumePartie(s)+'</p><p><b>Compte :</b> '+(p.distant?resumePartie(p.distant):'aucune partie')+'</p>'+
        (p.autreCompte?'<p>La partie locale était liée à un autre compte. Choisissez explicitement si vous voulez la transférer vers ce compte.</p>':'')+
        '<p>La partie choisie sera synchronisée sur ce compte. La restauration distante conserve une copie locale de secours (remplace la précédente copie de secours). Annuler suspend les envois pour cette session.</p>',
      actions});
    }finally{gestionCompte=false;}
  };
  DS.cloudPause=()=>cloud.suspendre();
  DS.cloudBackup=()=>locale.hasBackup;
  DS.cloudRestoreBackup=function(){
    if(cloud.busy){DS.emit('toast','Synchronisation en cours.','alert');return;}
    try { if(!cloud.suspendre())throw Error('Impossible de suspendre la liaison.'); afficherPartie(locale.restoreBackup());DS.emit('toast','Copie de secours restaurée ; synchronisation suspendue.','good'); }
    catch(e){DS.emit('toast',e.message,'error');}
  };
  DS.cloudRaw=function(){
    if(locale.raw===null){DS.emit('toast','Aucune sauvegarde locale.','alert');return;}
    const field=document.createElement('textarea');field.className='code';field.readOnly=true;field.value=locale.raw;
    ui.modal({title:'Données locales originales',icon:'cloud',body:field,actions:[{label:'Fermer'}]});field.select();
  };

  // ------------------------------------------------------------------ boucles
  let lastTick = Date.now();
  function tick() {
    if (!s) return;
    const now = Date.now();
    const dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt <= 0) return;
    if (dt > 5) {
      const rep = DS.offline(s, dt);
      if (dt > 60) ui.offlineReport(rep);
    } else {
      DS.tick(s, dt, document.hidden);
    }
    controleSucces();
    ui.render();
  }

  let lastFrame = 0;
  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function frame(now) {
    requestAnimationFrame(frame);
    if (!s || document.hidden) { lastFrame = now; return; }
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    if (dt < 1 / 32) return;
    lastFrame = now;
    const still = reducedMotion.matches || s.settings.motion === false;
    if (ui.tab === 'ship' && ui.scene && ui.scene.cv.isConnected) {
      ui.scene.reduced = still;
      ui.scene.setState(s);
      ui.scene.frame(dt);
    }
    if (ui.tab === 'specimen' && ui.specCanvas && ui.specCanvas.isConnected) {
      DS.drawSpecimen(ui.specCanvas.getContext('2d'), 128, 128, s.specimen.level, now / 1000, still);
    }
  }

  // ------------------------------------------------------------------ démarrage
  function boot(data) {
    let st = null;
    if (data && typeof data.save === 'string') { try { st = DS.sanitize(JSON.parse(data.save)); } catch (e) { st = null; } }
    const restoredHot = !!st;
    const hadSave = locale.raw !== null;
    if (!st) st = readLocal();
    const fresh = !st;
    s = st || DS.newState();
    if (fresh) DS.log(s, 'ARCHE-09 en ligne. Balise de détresse émise. Personne ne répond.', 'alert', 'antenna');
    ui.init(s);

    // Démarre les boucles et les écouteurs une seule fois, à l'entrée dans le jeu.
    let started = false;
    function startLoops() {
      if (started) return; started = true;
      lastTick = Date.now();
      setInterval(tick, 100);
      setInterval(() => DS.save(false), 15000);
      requestAnimationFrame(frame);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if(writeLocal())cloudSave(); }
        else { cloudInit(); actualiserCompte(); lastTick = Math.max(lastTick, Date.now() - 12 * 3600 * 1000); }
      });
      window.addEventListener('pagehide', writeLocal);
      if(compteAutorise())window.addEventListener('noctiloom:compte',actualiserCompte);
      cloudInit(); actualiserCompte();
    }
    // Entre dans le jeu : masque l'écran-titre, rapport hors-ligne si reprise, puis boucles.
    function enter(runOffline) {
      if (DS.titleScreen) DS.titleScreen.hide();
      if (runOffline && !fresh) {
        const elapsed = (Date.now() - (s.savedAt || Date.now())) / 1000;
        if (elapsed > 10) { const rep = DS.offline(s, elapsed); ui.render(true); ui.offlineReport(rep); }
      }
      if(locale.problem) DS.emit('toast',locale.problem+' Exportez les données originales dans Options.','error');
      cloudInit();
      controleSucces(true);
      startLoops();
    }

    // Sans geste au démarrage, présenter la commande de plein écran si nécessaire.
    if (restoredHot || !DS.titleScreen) { DS.pleinEcran.jouer(() => enter(true), false); return; }

    DS.titleScreen.show({
      hasSave: hadSave,
      reduced: reducedMotion.matches || (s.settings && s.settings.motion === false),
      exportCode: function () { return DS.exportCode(); },
      resume: hadSave ? 'reprendre la partie' : '',
      onCloud: () => DS.pleinEcran.jouer(() => { enter(true); void DS.cloudManage(); }),
      onContinue: () => DS.pleinEcran.jouer(() => enter(true)),
      onNew: () => DS.pleinEcran.jouer(() => { if (hadSave) DS.resetGame(); enter(false); }),
      onImport: function (code) {
        let next;
        try { next = DS.importCode(code); } catch (e) { return false; }
        DS.pleinEcran.jouer(() => { DS.replaceState(next, 'Sauvegarde importée.'); enter(false); });
        return true;
      }
    });
  }

  const hot = window.claude && window.claude.hot;
  try { if (hot && typeof hot.snapshot === 'function') hot.snapshot(() => ({ save: s ? DS.serialize(s) : null })); } catch (e) { /* facultatif */ }
  if (hot && typeof hot.ready === 'function') hot.ready(boot);
  else boot((hot && hot.data) || {});
})(window.DS);
