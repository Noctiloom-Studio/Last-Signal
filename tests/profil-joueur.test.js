'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const lire=f=>fs.readFileSync(path.join(__dirname,'..','js',f),'utf8');
function fixture({prod=true,storage=new Map(),session={connecte:false,pret:true}}={}){
  const events={},docEvents={};let dialogue;
  function el(tag){
    return {tag,style:{},children:[],attrs:{},textContent:'',setAttribute(k,v){this.attrs[k]=v;},append(...a){this.children.push(...a);},
      get firstElementChild(){return this.children[0];},replaceWith(other){if(this.parent){const i=this.parent.children.indexOf(this);this.parent.children[i]=other;other.parent=this.parent;}},
      querySelector(t){return this.children.find(x=>x.tag===t);},
      set innerHTML(v){if(v.includes('Pseudo<input'))this.children=[el('div'),el('input'),el('p')];}};
  }
  const button=el('button'),nick=el('b'),avatar=el('span');
  nick.clientWidth=180;
  Object.defineProperty(nick,'scrollWidth',{get(){return Math.ceil(nick.textContent.length*(parseFloat(nick.style.fontSize)||22)*0.63+2);}});button.append(avatar,nick);avatar.parent=button;
  const document={createElement:el,addEventListener:(n,fn)=>{(docEvents[n]??=[]).push(fn);},hidden:false};
  const DS={ROLES:[],partageSuccesAutorise:()=>prod,emit:()=>{},ui:{modal:d=>{dialogue=d;}}};
  const ctx=vm.createContext({console,DS,document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    getComputedStyle:()=>({fontSize:nick.style.fontSize||'22px'}),
    location:{},CustomEvent:class{constructor(type){this.type=type;}},NoctiloomCompte:{etat:()=>session},
    addEventListener:(n,fn)=>{(events[n]??=[]).push(fn);},dispatchEvent:e=>{for(const fn of events[e.type]||[])fn(e);}});
  ctx.window=ctx;
  for(const file of ['noctiloom-profil.js','arche.js'])vm.runInContext(lire(file),ctx);
  DS.arche.bindProfile(button);
  return {ctx,DS,button,nick,storage,session,events,get dialogue(){return dialogue;},emit:(n,key)=>ctx.dispatchEvent({type:n,key})};
}
test('profil bibliothèque : pseudo et photo affichés dans le cockpit, conservés après rechargement',()=>{
  const storage=new Map(),a=fixture({storage});
  a.ctx.NoctiloomProfil.enregistrer({pseudo:'Pilote Alpha',photo:'data:image/jpeg;base64,AAAA'});
  assert.equal(a.nick.textContent,'Pilote Alpha');assert.equal(a.button.firstElementChild.children[0].src,'data:image/jpeg;base64,AAAA');
  const b=fixture({storage});assert.equal(b.nick.textContent,'Pilote Alpha');assert.equal(b.button.firstElementChild.children[0].src,'data:image/jpeg;base64,AAAA');
});
test('invité : le pseudo saisi dans Last Signal est le profil commun et survit à la reprise',()=>{
  const a=fixture();a.button.onclick();a.dialogue.body.querySelector('input').value='Pilote Beta';a.dialogue.actions[0].fn();
  assert.equal(a.ctx.NoctiloomProfil.obtenir().pseudo,'Pilote Beta');assert.equal(fixture({storage:a.storage}).nick.textContent,'Pilote Beta');
});
test('compte connecté : identité restaurée, modifiée ou supprimée depuis la bibliothèque ; pas de doublon d’écouteur',()=>{
  const a=fixture({session:{connecte:true,pret:true}});
  a.ctx.NoctiloomProfil.enregistrer({pseudo:'Pilote Gamma'},{silencieux:true});
  a.emit('noctiloom:compte');assert.equal(a.nick.textContent,'Pilote Gamma');
  a.button.onclick();assert.equal(a.dialogue.body.children[1].href,'../#/profil');
  a.DS.arche.bindProfile(a.button);assert.equal(a.events['noctiloom:compte'].length,1);
  a.ctx.NoctiloomProfil.enregistrer({pseudo:'Pilote Delta'},{silencieux:true});a.emit('storage','noctiloom:profil');
  assert.equal(a.nick.textContent,'Pilote Delta');
  a.ctx.NoctiloomProfil.supprimerProfil();assert.equal(a.nick.textContent,'Nova');
});
test('aperçu isolé et changement de compte pendant la modification : aucune écriture du profil commun',()=>{
  const a=fixture();a.ctx.NoctiloomProfil.enregistrer({pseudo:'Profil Réel'});a.button.onclick();
  a.dialogue.body.querySelector('input').value='Autre pseudo';a.session.connecte=true;a.dialogue.actions[0].fn();
  assert.equal(a.ctx.NoctiloomProfil.obtenir().pseudo,'Profil Réel');
  const b=fixture({storage:a.storage,prod:false});assert.equal(b.nick.textContent,'Nova');
  b.button.onclick();b.dialogue.body.querySelector('input').value='Aperçu';b.dialogue.actions[0].fn();
  assert.equal(b.nick.textContent,'Aperçu');assert.equal(a.ctx.NoctiloomProfil.obtenir().pseudo,'Profil Réel');
});

test('pseudo long : ajustement mesuré, retour à la taille normale et repli lisible sur écran étroit',()=>{
  const a=fixture();
  a.ctx.NoctiloomProfil.enregistrer({pseudo:'Noctiloom Studio'});
  assert.equal(a.nick.textContent,'Noctiloom Studio');
  assert.ok(parseFloat(a.nick.style.fontSize)<22);
  assert.ok(a.nick.scrollWidth<=a.nick.clientWidth);
  a.nick.clientWidth=280;a.emit('resize');
  assert.equal(a.nick.style.fontSize,'');
  a.nick.clientWidth=78;a.emit('resize');
  assert.equal(a.nick.style.fontSize,'11px');assert.equal(a.nick.style.whiteSpace,'normal');
  a.ctx.NoctiloomProfil.enregistrer({pseudo:'Nova'});
  assert.equal(a.nick.style.fontSize,'');assert.equal(a.nick.style.whiteSpace,'nowrap');
});
