'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), path=require('node:path');
const {webcrypto}=require('node:crypto');
const root=path.join(__dirname,'..'), lire=f=>fs.readFileSync(path.join(root,f),'utf8');
function moteur(){
 const ctx=vm.createContext({console,Date,Math,TextEncoder,Uint8Array,crypto:webcrypto});ctx.window=ctx;
 for(const f of ['js/data.js','js/engine.js','js/sauvegarde-compte.js'])vm.runInContext(lire(f),ctx);
 return ctx.DS;
}
function stockage(entries=[]){
 const map=new Map(entries);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),map};
}
const key='dernier-signal-save',mark=key+'-cloud',backup=key+'-before-cloud';
function fixture(){
 const DS=moteur(), state=DS.newState(), store=stockage([[key,DS.serialize(state)]]),local=DS.creerPartieLocale(store);
 let auth={uid:'a',session:1},remote=null,writes=0,fail=false,clock=1000000,installed=0;
 const api={identite:()=>auth,lireSure:async()=>fail?{ok:false}:{ok:true,...auth,...(remote?{existe:true,...remote}:{existe:false})},ecrireSure:async(jeu,contenu,expected)=>{
  assert.equal(jeu,'last-signal');
  if(auth.uid!==expected.uid||auth.session!==expected.session||!!remote!==expected.existe||(remote&&(remote.maj!==expected.maj||remote.contenu!==expected.contenu)))return {ok:false,raison:'conflit'};
  remote={contenu,maj:(remote?.maj||0)+1};writes++;return {ok:true,...auth,maj:remote.maj};
 }};
 const c=DS.creerSauvegardeCompte({api,local,snapshot:()=>local.raw,install:s=>{local.write(s,{replace:true,protect:true});installed++;},cryptoApi:webcrypto,now:()=>clock});
 return {DS,state,store,local,c,api,get remote(){return remote},set remote(v){remote=v},get writes(){return writes},get installed(){return installed},switchTo(uid){auth={uid,session:auth.session+1}},fail(){fail=true},advance(){clock+=61000}};
}
test('codec : format local conservé, empreinte et contrôle du contenu',async()=>{
 const {DS,state}=fixture();const raw=DS.serialize(state);
 const e=await DS.codecCompte.encoder(raw,webcrypto);const d=await DS.codecCompte.decoder(e.contenu,webcrypto);
 assert.equal(d.raw,raw);assert.equal(d.state.v,2);
 const bad=JSON.parse(e.contenu);bad.partie=bad.partie.replace('"hull":100','"hull":1');
 await assert.rejects(DS.codecCompte.decoder(JSON.stringify(bad),webcrypto));
 await assert.rejects(DS.codecCompte.encoder('{"v":2,"res":{}}',webcrypto));
});
test('aucun envoi sans consentement, puis envoi conditionnel borné',async()=>{
 const f=fixture();assert.equal(await f.c.automatique(),false);assert.equal(f.writes,0);
 assert.equal((await f.c.inspecter()).distant,null);assert.equal(f.writes,0);
 assert.equal(await f.c.choisir('local'),true);assert.equal(f.writes,1);
 assert.equal(await f.c.automatique(),false);f.advance();
 assert.equal(await f.c.automatique(),true);assert.equal(f.writes,2);
});
test('conflit distant : pas de remplacement ni nouvel envoi sans choix',async()=>{
 const f=fixture();await f.c.inspecter();await f.c.choisir('local');f.advance();
 f.remote={...f.remote,maj:99};const localBefore=f.local.raw;
 assert.equal(await f.c.automatique(),false);assert.equal(f.writes,1);assert.equal(f.local.raw,localBefore);
 assert.equal(f.c.status,'attention');
 await f.c.inspecter();f.remote={...f.remote,maj:100};
 assert.equal(await f.c.choisir('local'),false);assert.equal(f.writes,1);
});
test('restauration explicite protège les octets locaux et peut être annulée',async()=>{
 const f=fixture(),before=f.local.raw;const remote=f.DS.newState();remote.stats.jumps=3;
 const encoded=await f.DS.codecCompte.encoder(f.DS.serialize(remote),webcrypto);f.remote={contenu:encoded.contenu,maj:5};
 await f.c.inspecter();assert.equal(f.installed,0);
 assert.equal(await f.c.choisir('distant'),true);assert.equal(f.installed,1);
 assert.equal(JSON.parse(f.store.getItem(backup)).raw,before);assert.equal(f.local.state.stats.jumps,3);
 f.local.restoreBackup();assert.equal(f.local.raw,before);assert.equal(f.local.marker().pause,true);
});
test('compte changé et lecture refusée : aucune écriture',async()=>{
 const f=fixture();await f.c.inspecter();f.switchTo('b');
 assert.equal(await f.c.choisir('local'),false);assert.equal(f.writes,0);
 await f.c.inspecter();assert.equal(await f.c.choisir('local'),true);f.switchTo('a');f.advance();
 assert.equal(await f.c.automatique(),false);assert.equal(f.writes,1);
 f.fail();assert.equal(await f.c.inspecter(),null);assert.equal(f.writes,1);
});
test('sauvegarde endommagée, quota de copie et onglet concurrent : original préservé',()=>{
 const DS=moteur(),bad=stockage([[key,'illisible']]),local=DS.creerPartieLocale(bad);
 assert.ok(local.problem);assert.throws(()=>local.write(DS.newState()));assert.equal(bad.getItem(key),'illisible');
 const f=fixture(),raw=f.local.raw;const setter=f.store.setItem;
 f.store.setItem=(k,v)=>{if(k===backup)throw Error('quota');setter(k,v);};
 assert.throws(()=>f.local.write(f.DS.newState(),{replace:true,protect:true}));assert.equal(f.store.getItem(key),raw);
 f.store.map.set(key,'autre onglet');assert.throws(()=>f.local.write(f.DS.newState()));assert.equal(f.store.getItem(key),'autre onglet');
});
test('partie distante illisible : blocage même sur demande manuelle',async()=>{
 const f=fixture();f.remote={contenu:'{}',maj:12};assert.equal(await f.c.inspecter(),null);
 assert.equal(await f.c.choisir('local'),false);assert.equal(f.writes,0);assert.equal(f.installed,0);
});

test('restauration depuis un autre compte conserve le lien précédent dans la copie de secours',async()=>{
 const f=fixture();await f.c.inspecter();await f.c.choisir('local');assert.equal(f.local.marker().uid,'a');
 f.switchTo('b');const r=f.DS.newState();r.stats.jumps=2;
 f.remote={contenu:(await f.DS.codecCompte.encoder(f.DS.serialize(r),webcrypto)).contenu,maj:4};
 const choix=await f.c.inspecter();assert.equal(choix.autreCompte,true);
 assert.equal(await f.c.choisir('distant'),true);assert.equal(f.local.marker().uid,'b');
 assert.equal(JSON.parse(f.store.getItem(backup)).marker.uid,'a');
 f.local.restoreBackup();assert.equal(f.local.marker().uid,'a');assert.equal(f.local.marker().pause,true);
});
test('refus de la copie de secours lors du changement de compte ne réattribue pas la partie',async()=>{
 const f=fixture();await f.c.inspecter();await f.c.choisir('local');f.switchTo('b');
 const r=f.DS.newState();r.stats.jumps=8;f.remote={contenu:(await f.DS.codecCompte.encoder(f.DS.serialize(r),webcrypto)).contenu,maj:8};
 const avant=f.local.raw,set=f.store.setItem;f.store.setItem=(k,v)=>{if(k===backup)throw Error('quota');set(k,v);};
 await f.c.inspecter();assert.equal(await f.c.choisir('distant'),false);
 assert.equal(f.local.raw,avant);assert.equal(f.local.marker().uid,'a');assert.equal(f.local.marker().pause,true);
});

test('compte déjà connecté : liaison visible, aucun envoi avant accord, sauvegarde manuelle immédiate après liaison',async()=>{
 const f=fixture();f.c.actualiserIdentite();assert.equal(f.c.status,'liaison');
 assert.equal(await f.c.automatique(true),false);assert.equal(f.writes,0);
 await f.c.inspecter();assert.equal(await f.c.choisir('local'),true);
 assert.equal(await f.c.automatique(true),true);assert.equal(f.writes,2);
 f.switchTo('b');f.c.actualiserIdentite();assert.equal(f.c.status,'attention');
 assert.equal(await f.c.automatique(true),false);assert.equal(f.writes,2);
});
test('codec accepte une progression réelle : scan, récupération, passage du temps et reprise',async()=>{
 const f=fixture(),s=f.state;
 f.DS.scan(s);for(let n=0;n<100;n++)f.DS.tick(s,0.1,false);
 s.savedAt=Date.now();
 const enc=await f.DS.codecCompte.encoder(f.DS.serialize(s),webcrypto);
 const dec=await f.DS.codecCompte.decoder(enc.contenu,webcrypto);
 assert.equal(dec.state.flags.scanned,true);assert.equal(dec.state.stats.time,s.stats.time);
});
