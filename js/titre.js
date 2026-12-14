/* Last Signal — titre Reborn, illustration locale et commandes accessibles.
   Contrat DS.titleScreen.show/hide inchangé ; aucune écriture de sauvegarde. */
'use strict';
(function(DS){
  if(!DS || typeof document==='undefined') return;
  const CSS=`
  #ls-titre{position:absolute;inset:0;z-index:9000;overflow:hidden;background:#080e18;color:#e1e9ed;font-family:var(--font-ui);isolation:isolate}
  #ls-titre[hidden]{display:none!important}
  #ls-titre{container-type:size}
  #ls-titre .ls-title-layout{height:100%;width:100%;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:0;min-height:0;padding:0;border:0;box-sizing:border-box;overflow:hidden}
  #ls-titre .title-art{min-width:0}
  @container (min-aspect-ratio: 5/4) {
    #ls-titre .ls-title-layout{grid-template-columns:minmax(0,1fr) minmax(240px,36%);grid-template-rows:minmax(0,1fr);align-items:center}
    #ls-titre .title-art{height:100%}
    #ls-titre .menu{position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:max-content;align-content:center;align-self:center;justify-self:center;gap:6px;box-sizing:border-box;width:min(90%,420px);height:auto;min-height:0;margin:0 0 max(12px,env(safe-area-inset-bottom));padding:8px;background:linear-gradient(180deg,#172631e8,#090f17e8);border:1px solid #536e80;border-image:none;border-radius:4px;box-shadow:0 5px 16px #0007}
  }
  #ls-titre .title-art{position:relative;min-height:0;overflow:hidden;background:#080e18}
  #ls-titre .title-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center;display:block;max-height:none;max-width:none;clip-path:none}
  #ls-titre .title-art{background:radial-gradient(ellipse at center,#182a3d,#080e18 75%)}
  #ls-titre .title-art img{object-fit:contain;clip-path:inset(0 0 0 0)}
  #ls-titre .title-art::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 84%,#080e18);pointer-events:none}
  #ls-titre .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  #ls-titre .menu{position:relative;display:grid;gap:5px;margin:0 max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));padding:10px;background:linear-gradient(#1b2935,#090f17);border:2px solid #6c8495;border-image:var(--hd-acier) 12 stretch;border-image-width:10px;box-shadow:0 5px 16px #0009,inset 0 0 0 4px #0a1119}
  #ls-titre .menu .btn{display:grid;grid-template-columns:24px minmax(0,1fr) 16px;align-items:center;text-align:center;box-sizing:border-box;min-height:48px;height:clamp(48px,6.5cqh,56px);max-height:56px;width:100%;min-width:0;margin:0;padding:5px 10px;gap:6px;font:600 clamp(13px,3.8cqw,18px)/1.15 var(--font-px);letter-spacing:.04em;text-transform:uppercase;white-space:normal;border-width:1px;border-image-width:4px;flex:none}
  #ls-titre .menu .btn:focus-visible{outline:2px solid #a9f6fc;outline-offset:2px}
  #ls-titre .menu .btn.primary:not(:disabled){background:linear-gradient(#18535c,#103039);color:#caffff;border-image-source:var(--hd-signal);box-shadow:inset 0 0 12px #63e3e83b,0 0 9px #40bac144}
  #ls-titre .menu .btn:disabled{opacity:.55}
  #ls-titre .menu .symbol{font:600 19px/1 system-ui;color:inherit}
  #ls-titre .sheet{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:12px;background:#03070dde}
  #ls-titre .sheet[hidden]{display:none!important}
  #ls-titre .sheet .card{width:100%;max-height:100%;overflow:auto;padding:12px;display:grid;gap:9px}
  #ls-titre .sheet h2{font:600 19px var(--font-px)}
  #ls-titre .sheet .row{display:flex;flex-wrap:wrap;gap:6px}
  #ls-titre .sheet .btn{min-height:44px;flex:1}
  #ls-titre textarea{width:100%;min-height:76px;background:#0b141e;color:#e1e9ed;border:1px solid #718596;padding:7px;resize:vertical;font:12px var(--font-ui)}
  #ls-titre .msg{min-height:18px;font-size:12px;color:#dda65b}
  #ls-titre .msg.ok{color:#95d8ac}
  #ls-titre .sheet label{font-size:12px;color:#c0cbd2}
  @container (max-height:300px) and (min-aspect-ratio:5/4){#ls-titre .menu{gap:3px;padding:5px}#ls-titre .menu .btn{height:44px;min-height:44px;font-size:13px}}
  `;
  let root,menu,cont,sheet,body,opts={},previous=null,still=false;
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
  function button(label,fn,cls='btn'){const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
  function command(label,symbol,fn,cls='btn'){
    const b=button('',fn,cls),i=make('span','symbol',symbol),a=make('span','symbol','›');
    i.setAttribute('aria-hidden','true');a.setAttribute('aria-hidden','true');b.append(i,make('span','',label),a);return b;
  }
  function close(){sheet.hidden=true;menu.inert=false;if(previous?.isConnected)previous.focus();}
  function open(title){previous=sheet.hidden?document.activeElement:previous;body.replaceChildren();body.append(make('h2','',title));sheet.hidden=false;menu.inert=true;return body;}
  function finish(){body.append(button('Fermer',close,'btn dark'));body.querySelector('button')?.focus();}
  function codes(){
    const b=open('Sauvegarde par code'),out=make('textarea'),input=make('textarea'),msg=make('p','msg');
    out.readOnly=true;out.setAttribute('aria-label','Code de sauvegarde');input.setAttribute('aria-label','Code à importer');input.placeholder='Collez votre code de sauvegarde';
    try{out.value=opts.hasSave&&opts.exportCode?opts.exportCode():'';}catch(e){out.value='';}
    const copy=button('Copier le code',async()=>{out.focus();out.select();try{await navigator.clipboard.writeText(out.value);msg.textContent='Code copié.';msg.className='msg ok';}catch(e){msg.textContent='Code sélectionné : copiez-le manuellement.';}});
    copy.disabled=!opts.hasSave;
    b.append(make('label','','Exporter la partie'),out,copy,make('label','','Importer une partie'),input,button('Charger le code',()=>{
      if(!input.value.trim()){msg.textContent='Collez un code.';return;}
      if(opts.hasSave&&!window.confirm('Remplacer la partie actuelle par ce code ?'))return;
      if(!opts.onImport?.(input.value.trim()))msg.textContent='Code de sauvegarde invalide.';
    }),msg);finish();
  }
  function newGame(){
    if(!opts.hasSave){opts.onNew?.();return;}
    const b=open('Nouvelle partie');
    b.append(make('p','','Une sauvegarde existe déjà. Commencer une nouvelle partie effacera la progression actuelle sur cet appareil.'),button('Exporter avant de continuer',codes),button('Tout effacer et commencer',()=>{close();opts.onNew?.();},'btn red'));finish();
  }
  function options(){
    const b=open('Options');
    b.append(make('p','','Le décor du titre est fixe. Les réglages du jeu restent disponibles en partie.'),button('Sauvegarde par code',codes));finish();
  }
  function build(){
    if(root)return;
    const style=make('style');style.id='ls-titre-css';style.textContent=CSS;document.head.append(style);
    root=make('div');root.id='ls-titre';root.hidden=true;
    const stage=make('div','ls-title-layout'),art=make('div','title-art'),image=make('img');
    image.src='assets/title/reborn.png';image.alt='';image.draggable=false;
    art.append(image,make('h1','sr-only','Last Signal — ARCHE-09'));
    menu=make('nav','menu');menu.setAttribute('aria-label','Menu principal');
    cont=command('Continuer','▶',()=>{if(!cont.disabled)opts.onContinue?.();},'btn primary');
    menu.append(cont,command('Nouvelle partie','＋',newGame,'btn'),command('Importer','↥',codes),command('Options','⚙',options));
    stage.append(art,menu);sheet=make('div','sheet');sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Menu du titre');sheet.setAttribute('aria-modal','true');
    body=make('div','card frame');sheet.append(body);root.append(stage,sheet);
    document.getElementById('game-shell').append(root);
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden){e.preventDefault();e.stopPropagation();close();}if(e.key==='Tab'&&!sheet.hidden){const a=[...body.querySelectorAll('button:not(:disabled),textarea')];if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a[a.length-1].focus();}else if(!e.shiftKey&&document.activeElement===a[a.length-1]){e.preventDefault();a[0].focus();}}});
  }
  DS.titleScreen={show(o){build();opts=o||{};still=!!opts.reduced;root.classList.toggle('still',still);cont.disabled=!opts.hasSave;menu.querySelectorAll('.btn')[1].classList.toggle('primary',!opts.hasSave);close();root.hidden=false;(opts.hasSave?cont:menu.querySelectorAll('.btn')[1]).focus();},hide(){if(root){close();root.hidden=true;}}};
})(window.DS);
