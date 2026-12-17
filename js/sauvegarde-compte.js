/* Last Signal — liaison facultative au compte Noctiloom.
   La sauvegarde locale v2 reste la référence ; aucune restauration implicite. */
'use strict';
(function (DS) {
  const GAME = 'last-signal';
  const KEY = 'dernier-signal-save';
  const MARK = KEY + '-cloud';
  const BACKUP = KEY + '-before-cloud';
  const MAX = 850000;
  const record = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  function canonical(v) {
    if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
    if (record(v)) return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
    return JSON.stringify(v);
  }
  async function digest(str, cryptoApi) {
    const bytes = new TextEncoder().encode(str);
    const hash = await cryptoApi.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2,'0')).join('');
  }
  const bytes = str => new TextEncoder().encode(str).length;
  function localDecode(raw) {
    const v = JSON.parse(raw);
    if (!record(v) || !record(v.res) || (v.v !== undefined && (!Number.isInteger(v.v) || v.v < 1 || v.v > 2)))
      throw Error('Sauvegarde locale incompatible ou illisible.');
    return DS.sanitize(v);
  }
  function shape(v, sample) {
    if (sample === null) return v === null || typeof v === 'string' || record(v);
    if (Array.isArray(sample)) return Array.isArray(v);
    if (record(sample)) return record(v) && Object.keys(sample).filter(k=>k[0]!=='_').every(k=>own(v,k)&&shape(v[k],sample[k]));
    if (typeof sample === 'number') return typeof v === 'number' && Number.isFinite(v) && v >= 0;
    return typeof v === typeof sample;
  }
  function validJson(v, depth=0) {
    if (depth > 20) return false;
    if (v === null || typeof v === 'boolean' || typeof v === 'string') return true;
    if (typeof v === 'number') return Number.isFinite(v);
    if (Array.isArray(v)) return v.every(x=>validJson(x,depth+1));
    return record(v) && Object.keys(v).every(k=>!['__proto__','prototype','constructor'].includes(k) && validJson(v[k],depth+1));
  }
  function validateCloud(raw) {
    const v=JSON.parse(raw), model=JSON.parse(DS.serialize(DS.newState()));
    if (!record(v) || v.v !== 2 || !validJson(v) || !shape(v,model) ||
        Object.keys(v).some(k=>!own(model,k)) || !Number.isSafeInteger(v.savedAt) || !Number.isSafeInteger(v.created) ||
        v.savedAt < v.created || v.hull > 100)
      throw Error('Partie du compte incompatible ou endommagée.');
    const clean=DS.sanitize(v);
    // Refuser une restauration qui ferait disparaître des compteurs ou des modules.
    for(const k of ['mods','research','archives','crew','stats','signal','anomaly','specimen','res','run','hull','obj','sector','jumps','echoes','echoesEarned'])
      if(canonical(v[k])!==canonical(clean[k])) throw Error('Progression du compte incohérente.');
    return clean;
  }
  async function encoder(raw, cryptoApi=globalThis.crypto) {
    if (typeof raw!=='string' || bytes(raw)>MAX) throw Error('Partie trop volumineuse.');
    validateCloud(raw);
    const hash=await digest(raw,cryptoApi);
    const contenu=JSON.stringify({format:'last-signal-save',version:1,partie:raw,empreinte:hash});
    if (bytes(contenu)>MAX) throw Error('Partie trop volumineuse pour le compte.');
    return {contenu,hash};
  }
  async function decoder(contenu, cryptoApi=globalThis.crypto) {
    if (typeof contenu!=='string' || bytes(contenu)>MAX) throw Error('Partie distante trop volumineuse ou illisible.');
    const doc=JSON.parse(contenu);
    if(!record(doc)||doc.format!=='last-signal-save'||doc.version!==1||typeof doc.partie!=='string'||
        !/^[a-f0-9]{64}$/.test(doc.empreinte||'')||Object.keys(doc).length!==4)
      throw Error('Format de sauvegarde du compte inconnu.');
    if(await digest(doc.partie,cryptoApi)!==doc.empreinte) throw Error('Partie du compte endommagée : aucune donnée remplacée.');
    return {raw:doc.partie,hash:doc.empreinte,state:validateCloud(doc.partie)};
  }
  function marker(storage) {
    try {
      const m=JSON.parse(storage.getItem(MARK));
      if(!record(m)||typeof m.uid!=='string'||!m.uid||typeof m.pause!=='boolean')return null;
      if(!m.pause&&(!Number.isSafeInteger(m.maj)||m.maj<0||!/^[a-f0-9]{64}$/.test(m.hash||'')))return null;
      return m;
    } catch {return null;}
  }
  DS.creerPartieLocale = function(storage) {
    let raw=null,state=null,readable=false,problem='';
    try {raw=storage.getItem(KEY);readable=true;if(raw!==null)state=localDecode(raw);}
    catch {problem=readable?'Sauvegarde locale illisible : données originales conservées.':'Stockage local indisponible.';}
    function current() {
      if(!readable)throw Error('Stockage local indisponible.');
      if(storage.getItem(KEY)!==raw)throw Error('Partie modifiée dans un autre onglet : exportez puis rechargez.');
    }
    function write(next,{replace=false,protect=false}={}) {
      current();
      if(problem&&!replace)throw Error(problem);
      const text=DS.serialize(next);
      if(protect && raw!==null)storage.setItem(BACKUP,JSON.stringify({raw,marker:marker(storage)}));
      storage.setItem(KEY,text);
      raw=text;state=next;problem='';
      return text;
    }
    return {
      get raw(){return raw},get state(){return state},get problem(){return problem},get readable(){return readable},
      current,write,
      marker:()=>marker(storage),
      setMarker(m){current();storage.setItem(MARK,JSON.stringify(m));},
      pause(){const m=marker(storage);if(m){current();storage.setItem(MARK,JSON.stringify({...m,pause:true}));}},
      get hasBackup(){try{return !!storage.getItem(BACKUP);}catch{return false;}},
      restoreBackup(){
        current();
        const b=JSON.parse(storage.getItem(BACKUP)||'null');
        if(!record(b)||typeof b.raw!=='string')throw Error('Aucune copie de secours valide.');
        const next=localDecode(b.raw);
        // Désactiver la liaison avant de remettre la sauvegarde précédente.
        const m=b.marker;
        if(record(m)&&typeof m.uid==='string'&&m.uid)storage.setItem(MARK,JSON.stringify({...m,pause:true}));
        else {const courant=marker(storage);if(courant)storage.setItem(MARK,JSON.stringify({...courant,pause:true}));}
        storage.setItem(KEY,b.raw);raw=b.raw;state=next;problem='';
        return next;
      }
    };
  };
  const sameIdentity=(a,b)=>!!a&&!!b&&a.uid===b.uid&&a.session===b.session;
  const sameDoc=(a,b)=>sameIdentity(a,b)&&a.existe===b.existe&&(!a.existe||(a.maj===b.maj&&a.contenu===b.contenu));
  DS.creerSauvegardeCompte = function({api,local,snapshot,install,notify=()=>{},cryptoApi=globalThis.crypto,now=()=>Date.now()}) {
    let busy=false,pending=null,lastAttempt=0,held=false,status='local';
    const set=(v,msg='')=>{if(status!==v||msg){status=v;notify(v,msg);}};
    const identity=()=>api?.identite?.();
    const guard=i=>{if(!sameIdentity(i,identity()))throw Error('Le compte a changé : opération annulée.');};
    const read=async()=>{
      const i=identity();if(!i)throw Error('Connectez-vous dans la bibliothèque Noctiloom.');
      const d=await api.lireSure(GAME);
      guard(i);
      if(!d?.ok||!sameIdentity(i,d))throw Error(d?.raison==='permission-denied'?'Le compte refuse l’accès à cette sauvegarde (règles Firebase). Aucune donnée modifiée.':'Lecture du compte impossible : vérifiez la connexion. Aucune donnée modifiée.');
      const decoded=d.existe?await decoder(d.contenu,cryptoApi):null;
      guard(i);
      return {d,decoded};
    };
    const remember=(i,maj,hash)=>{local.setMarker({uid:i.uid,maj,hash,pause:false});held=false;};
    async function send(expected){
      guard(expected);
      const raw=snapshot();if(typeof raw!=='string')throw Error('Sauvegarde locale indisponible.');
      const e=await encoder(raw,cryptoApi);guard(expected);local.current();
      const out=await api.ecrireSure(GAME,e.contenu,expected);
      guard(expected);
      if(!out?.ok||!sameIdentity(out,expected)||!Number.isSafeInteger(out.maj))throw Error(out?.raison==='conflit'?'La partie du compte a changé. Vérifiez les deux parties.':out?.raison==='permission-denied'?'Firebase refuse l’enregistrement de cette partie. Sauvegarde locale conservée.':'Envoi impossible : sauvegarde locale conservée.');
      remember(expected,out.maj,e.hash);
    }
    const fail=e=>{held=true;pending=null;set('attention',e.message||'Synchronisation suspendue.');};
    return {
      get status(){return status},get busy(){return busy},
      actualiserIdentite(){
        if(busy)return;
        const m=local.marker(), i=identity();
        if(!i)set('local');
        else if(!m&&!held)set('liaison');
        else if(held||m?.uid!==i.uid||m?.pause)set('attention');
        else if(status==='local'||status==='liaison')set('verification');
      },
      async inspecter(){
        if(busy)return null;
        busy=true;pending=null;held=true;set('sync');
        try {
          const {d,decoded}=await read();
          const m=local.marker();
          local.current();
          pending={d,decoded};
          set('attention');
          return {distant:decoded?.state||null,maj:d.maj||0,autreCompte:!!m&&m.uid!==d.uid};
        }catch(e){fail(e);return null;}finally{busy=false;}
      },
      async choisir(choix){
        if(busy||!pending||!['local','distant'].includes(choix))return false;
        const p=pending;pending=null;busy=true;held=true;set('sync');
        try{
          guard(p.d);local.current();
          const fresh=await read();
          if(!sameDoc(fresh.d,p.d))throw Error('La partie du compte a changé depuis votre choix. Vérifiez-la de nouveau.');
          if(choix==='local'){
            // L'ancien repère est suspendu avant l'envoi ; pas de reprise automatique en cas d'erreur.
            local.pause();
            await send(p.d);
          }else{
            if(!fresh.decoded)throw Error('Le compte ne contient aucune partie.');
            // Le marqueur reste en pause même si une écriture locale échoue.
            local.pause();
            guard(p.d);
            install(fresh.decoded.state);
            remember(p.d,p.d.maj,fresh.decoded.hash);
          }
          set('ok');return true;
        }catch(e){fail(e);return false;}finally{busy=false;lastAttempt=now();}
      },
      async automatique(force=false){
        const m=local.marker(),i=identity();
        if(busy||held||!m||m.pause||!i||i.uid!==m.uid||(!force&&now()-lastAttempt<60000))return false;
        lastAttempt=now();busy=true;set('sync');
        try{
          local.current();
          const {d,decoded}=await read();
          if(!d.existe||d.uid!==m.uid||d.maj!==m.maj||decoded.hash!==m.hash)throw Error('Partie du compte modifiée ailleurs : choisissez la partie à garder.');
          await send(d);set('ok');return true;
        }catch(e){fail(e);return false;}finally{busy=false;}
      },
      suspendre(){
        held=true;pending=null;
        try{local.pause();set('attention','Synchronisation suspendue. La partie locale reste disponible.');return true;}
        catch(e){fail(e);return false;}
      }
    };
  };
  DS.codecCompte={encoder,decoder};
})(typeof window!=='undefined'?window.DS:globalThis.DS);
