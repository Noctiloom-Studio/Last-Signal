'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const racine = path.join(__dirname,'..');
const lire = (...p) => fs.readFileSync(path.join(racine,...p),'utf8');
function moteur() {
  const ctx = vm.createContext({console, Math, Date});
  ctx.window=ctx;
  for(const f of ['data.js','engine.js','succes.js']) vm.runInContext(lire('js',f),ctx);
  return ctx.DS;
}
test('aucun succès sur un état initial et aucune mutation de la partie',()=>{
  const DS=moteur(), s=DS.newState(), avant=DS.serialize(s);
  assert.equal(DS.succesAcquis(s).length,0);
  assert.equal(DS.serialize(s),avant);
});
test('les 23 succès sont déclenchables et déclarés une seule fois dans le catalogue',()=>{
  const DS=moteur(), s=DS.newState();
  const cas=[
    ["premier-scan", s=>{s.flags.scanned = true;}],
    ["premier-module", s=>{s.mods.solar = 1;}],
    ["dix-niveaux", s=>{s.mods.solar = 10;}],
    ["cinq-modules", s=>{Object.assign(s.mods,{solar:1,drone:1,collector:1,condenser:1,greenhouse:1});}],
    ["arche-complete", s=>{for(const m of DS.MODULES) s.mods[m.id] = 1;}],
    ["premiere-recherche", s=>{s.research.gloves = true;}],
    ["dix-recherches", s=>{for(const r of DS.RESEARCH.slice(0,10)) s.research[r.id] = true;}],
    ["vingt-recherches", s=>{for(const r of DS.RESEARCH.slice(0,20)) s.research[r.id] = true;}],
    ["equipage-six", s=>{s.crew.total = 6;}],
    ["premiere-affectation", s=>{s.crew.roles.engineer = 1;}],
    ["premiere-expedition", s=>{s.stats.exps = 1;}],
    ["dix-expeditions", s=>{s.stats.exps = 10;}],
    ["mille-recuperations", s=>{s.stats.clicks = 1000;}],
    ["premier-saut", s=>{s.stats.jumps = 1;}],
    ["sixieme-secteur", s=>{s.stats.maxSector = 5;}],
    ["dix-sauts", s=>{s.stats.jumps = 10;}],
    ["specimen", s=>{s.specimen.found = true;}],
    ["nourrir-specimen", s=>{s.stats.fed = 1;}],
    ["specimen-15", s=>{s.specimen.found = true; s.specimen.level = 15;}],
    ["premiere-anomalie", s=>{s.anomaly.done.blackout = true;}],
    ["six-anomalies", s=>{for(const an of DS.ANOMALIES) s.anomaly.done[an.id] = true;}],
    ["premier-signal", s=>{s.signal.emissions = 1;}],
    ["dernier-signal", s=>{s.signal.won = true;}]
  ];
  for(const [id,preparer] of cas){
    const etat=DS.newState(); preparer(etat);
    assert.ok(DS.succesAcquis(etat).some(a=>a.id===id),id);
    preparer(s);
  }
  const doc=lire('docs','SUCCES.md');
  const catalogue=JSON.parse(doc.match(/\x60\x60\x60json\s*([\s\S]*?)\x60\x60\x60/)[1]);
  const ids=catalogue.map(a=>a.id);
  assert.equal(new Set(ids).size,23);
  assert.equal(JSON.stringify(Array.from(DS.succesAcquis(s),a=>a.id)),JSON.stringify(ids));
  assert.ok(ids.every(id=>/^[a-z0-9_-]{1,48}$/.test(id)));
});
test('rétroactivité, absence de doublons et absence ou refus du profil',()=>{
  const DS=moteur(),s=DS.newState();s.stats.jumps=10;
  const acquis={}, profil={succes:()=>acquis,debloquer(jeu,id){assert.equal(jeu,'last-signal');if(acquis[id])return false;acquis[id]=1;return true}};
  assert.equal(DS.verifierSucces(s,profil).length,2);
  assert.equal(DS.verifierSucces(s,profil).length,0);
  assert.equal(DS.verifierSucces(s,null).length,0);
  assert.equal(DS.verifierSucces(s,{debloquer(){throw Error('refus')}}).length,0);
});
test('aucun partage dans les aperçus ; module chargé avant le démarrage',()=>{
  const DS=moteur();
  assert.equal(DS.partageSuccesAutorise({origin:'https://noctiloom-studio.github.io',pathname:'/Last-Signal/'}),true);
  assert.equal(DS.partageSuccesAutorise({origin:'https://noctiloom-studio.github.io',pathname:'/preview/'}),false);
  assert.equal(DS.partageSuccesAutorise({origin:'http://localhost:8000',pathname:'/Last-Signal/'}),false);
  const html=lire('index.html');
  assert.ok(html.indexOf('js/noctiloom-profil.js')>=0&&html.indexOf('js/noctiloom-profil.js')<html.indexOf('js/succes.js'));
  assert.ok(html.indexOf('js/succes.js')<html.indexOf('js/main.js'));
});
