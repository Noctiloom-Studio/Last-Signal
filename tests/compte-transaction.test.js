'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../js/noctiloom-compte.js'),'utf8');
async function fixture({restaurer=false}={}){
 const data=new Map(),storage=new Map(),auth={currentUser:{uid:'a'}};
 let authChange, initialCallbacks=[], switchAfterRead=false, writes=0, reads=0;
 const setUid=uid=>{auth.currentUser=uid?{uid}:null;authChange(auth.currentUser);};
 const snap=ref=>({exists:()=>data.has(ref),data:()=>data.get(ref)});
 const app={initializeApp:()=>({})};
 const authentification={getAuth:()=>auth,onAuthStateChanged:(a,fn)=>{if(!authChange)authChange=fn;if(restaurer)initialCallbacks.push(fn);else fn(auth.currentUser);return ()=>{};},
  GoogleAuthProvider:class{setCustomParameters(){}},signInWithPopup:async()=>({})};
 const firestore={getFirestore:()=>({}),doc:(db,...p)=>p.join('/'),
  getDocFromServer:async ref=>{reads++;return snap(ref);},
  runTransaction:async(db,fn)=>{
   let prochain;
   const val=await fn({get:async ref=>{const d=snap(ref);if(switchAfterRead)setUid('b');return d;},set:(ref,v)=>{prochain={ref,v};}});
   if(prochain){data.set(prochain.ref,prochain.v);writes++;}
   return val;
  }};
 const ctx=vm.createContext({console,Date,TextEncoder,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  setTimeout:()=>1,clearTimeout:()=>{},CustomEvent:class{},addEventListener:()=>{},dispatchEvent:()=>{},
  NoctiloomProfil:{supprimerTout:()=>{}},
  __sdk:async u=>u.endsWith('firebase-app.js')?app:u.endsWith('firebase-auth.js')?authentification:u.endsWith('firebase-firestore.js')?firestore:null});
 ctx.window=ctx;
 // Le seul remplacement est le transport du SDK ; le code du compte et de la transaction reste exécuté.
 vm.runInContext(src.replaceAll('import(BASE +','__sdk(BASE +'),ctx);
 if(!restaurer)await ctx.NoctiloomCompte.connecter();
 const partie=ctx.NoctiloomCompte.partie;
 return {partie,data,setUid,restaurerSession(){for(const fn of initialCallbacks.splice(0))fn(auth.currentUser);},get attente(){return initialCallbacks.length;},get writes(){return writes},get reads(){return reads},switchDuringRead(){switchAfterRead=true;}};
}
test('API commune : lecture serveur et écriture transactionnelle sur révision et contenu attendus',async()=>{
 const f=await fixture(),a=await f.partie.lireSure('last-signal');
 assert.equal(a.ok,true);assert.equal(a.existe,false);assert.equal(f.reads,1);
 const first=await f.partie.ecrireSure('last-signal','partie A',a);
 assert.equal(first.ok,true);assert.equal(f.writes,1);
 assert.equal((await f.partie.ecrireSure('last-signal','autre',a)).raison,'conflit');
 const b=await f.partie.lireSure('last-signal');
 f.data.set('parties/a/jeux/last-signal',{maj:b.maj,contenu:'modifiée ailleurs'});
 assert.equal((await f.partie.ecrireSure('last-signal','nouvelle',b)).raison,'conflit');
 assert.equal(f.writes,1);
});
test('API commune : aucune écriture dans une autre session ou après changement de compte pendant la transaction',async()=>{
 const f=await fixture(),a=await f.partie.lireSure('last-signal');f.setUid('b');
 assert.equal((await f.partie.ecrireSure('last-signal','partie A',a)).raison,'compte-change');
 f.setUid('a');const b=await f.partie.lireSure('last-signal');f.switchDuringRead();
 assert.equal((await f.partie.ecrireSure('last-signal','partie A',b)).raison,'compte-change');assert.equal(f.writes,0);
});
test('API commune : borne UTF-8 et identifiant de jeu',async()=>{
 const f=await fixture(),a=await f.partie.lireSure('last-signal');
 assert.equal((await f.partie.ecrireSure('last-signal','é'.repeat(430000),a)).ok,false);
 assert.equal((await f.partie.ecrireSure('../autre','x',a)).ok,false);assert.equal(f.writes,0);
});

test('session bibliothèque restaurée avant consultation, sans popup ni écriture',async()=>{
 const f=await fixture({restaurer:true});let termine=false;
 const p=f.partie.preparer().then(r=>{termine=true;return r});
 for(let i=0;i<30&&f.attente<2;i++)await Promise.resolve();
 assert.equal(f.attente,2);assert.equal(termine,false);
 f.restaurerSession();const r=await p;
 assert.equal(r.ok,true);assert.equal(r.identite.uid,'a');assert.equal(f.writes,0);
 assert.equal((await f.partie.lireSure('last-signal')).existe,false);
});
