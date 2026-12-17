/* Last Signal — titre Reborn, illustration locale et commandes accessibles.
   Contrat DS.titleScreen.show/hide inchangé ; aucune écriture de sauvegarde. */
'use strict';
(function(DS){
  if(!DS || typeof document==='undefined') return;
  const CSS=`
  #ls-titre{position:absolute;inset:0;z-index:9000;overflow:hidden;background:#080e18;color:#e1e9ed;font-family:var(--font-ui);isolation:isolate}
  #ls-titre[hidden]{display:none!important}
  /* LS-04G — one live menu, original art cropped before its printed controls.
     Source: 941 x 1672; printed frame starts at y1125. */
  #ls-titre{container-type:size}
  #ls-titre .ls-title-layout{height:100%;width:100%;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:0;min-height:0;padding:0;border:0;box-sizing:border-box;overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#142c42,#080e18 85%)}
  #ls-titre .title-art{position:relative;container-type:size;min-width:0;min-height:0;overflow:hidden}
  #ls-titre .title-art img{position:absolute;top:0;left:50%;transform:translateX(-50%);width:max(100%,84.77cqh);max-width:120%;height:auto;max-height:none;display:block;clip-path:inset(0 0 34% 0)}
  #ls-titre .title-art::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 75%,#080e18);pointer-events:none}
  #ls-titre .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  /* Use only the outer metal frame of the original illustration.
     The opaque interior masks every printed control, independently of scaling. */
  #ls-titre .menu{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:max-content;align-content:center;align-self:center;justify-self:center;gap:6px;box-sizing:border-box;width:min(96%,480px);height:auto;min-height:0;margin:0 0 max(6px,env(safe-area-inset-bottom));padding:clamp(18px,4cqw,26px) 12%;background:#080e18 url('assets/title/reborn.webp') 50% 94% / 130.7% 350.5% no-repeat;border:0;border-image:none;box-shadow:none}
  #ls-titre .menu::before{content:'';position:absolute;z-index:-1;inset:9% 9% 9%;background:linear-gradient(145deg,#111e2a,#070d15 75%);box-shadow:inset 0 0 10px #000;pointer-events:none}
  #ls-titre .menu .btn{display:grid;grid-template-columns:24px minmax(0,1fr) 16px;align-items:center;text-align:center;box-sizing:border-box;min-height:44px;height:clamp(44px,6cqh,52px);max-height:52px;width:100%;min-width:0;margin:0;padding:5px 8px;gap:5px;font:600 clamp(12px,3.8cqw,17px)/1.1 var(--font-px);letter-spacing:.045em;text-transform:uppercase;white-space:normal;border:1px solid #71869b;border-image:none;border-radius:4px;background:linear-gradient(170deg,#26394a,#101b28 55%,#0b141f);color:#e0e8f4;box-shadow:inset 0 0 0 1px #0b111c,0 2px 3px #0009;flex:none}
  #ls-titre .menu .btn:hover:not(:disabled),#ls-titre .menu .btn:focus-visible{outline:2px solid #90e9f2;outline-offset:1px;color:#eaffff}
  #ls-titre .menu .btn.primary:not(:disabled){background:linear-gradient(#174e59,#0b2d37);color:#caffff;border-color:#79ebef;box-shadow:inset 0 0 8px #2ce3e763,0 0 7px #40bac155}
  #ls-titre .menu .btn:disabled{opacity:1;color:#81909e;background:#111b26;border-color:#455768}
  #ls-titre .menu .symbol img{display:block;width:24px;height:24px}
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
  @container (min-aspect-ratio: 5/4) {
    #ls-titre .ls-title-layout{grid-template-columns:minmax(0,1fr) minmax(240px,40%);grid-template-rows:minmax(0,1fr);align-items:center}
    #ls-titre .title-art{height:100%}
    #ls-titre .menu{margin:0;width:98%;padding:20px 12%}
  }
  @container (max-height:420px){#ls-titre .menu{gap:4px;padding-top:14px;padding-bottom:14px}#ls-titre .menu .btn{height:44px;min-height:44px;font-size:12px}}
  `;
  let root,menu,cont,sheet,body,opts={},previous=null,still=false;
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
  function button(label,fn,cls='btn'){const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
  function command(label,symbol,fn,cls='btn'){
    const b=button('',fn,cls),i=make('span','symbol'),a=make('span','symbol','›');
    i.innerHTML=DS.icon(symbol);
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
    b.append(make('p','','Le décor du titre est fixe. Les réglages du jeu restent disponibles en partie.'),button('Sauvegarde par code',codes),button('Sauvegarde du compte Noctiloom',()=>{close();opts.onCloud?.();}));finish();
  }
  function build(){
    if(root)return;
    const style=make('style');style.id='ls-titre-css';style.textContent=CSS;document.head.append(style);
    root=make('div');root.id='ls-titre';root.hidden=true;
    const stage=make('div','ls-title-layout'),art=make('div','title-art'),image=make('img');
    image.fetchPriority='high';image.src='assets/title/reborn.webp';image.alt='';image.draggable=false;
    art.append(image,make('h1','sr-only','Last Signal — ARCHE-09'));
    const immersive=make('button','tool-btn frame immersive-toggle titre-immersive');
    immersive.type='button';immersive.hidden=true;immersive.id='titre-immersive-toggle';
    immersive.innerHTML="<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path class=\"agrandir\" d=\"M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6\"/><path class=\"reduire\" d=\"M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6\"/></svg>";
    immersive.setAttribute('aria-label','Passer en plein écran');
    immersive.setAttribute('aria-pressed','false');
    const info=make('p','titre-immersive-info');info.id='titre-plein-ecran-info';info.hidden=true;info.setAttribute('role','status');
    art.append(immersive,info);DS.pleinEcran?.lier(immersive);
    menu=make('nav','menu');menu.setAttribute('aria-label','Menu principal');
    cont=command('Continuer','play',()=>{if(!cont.disabled)opts.onContinue?.();},'btn primary');
    menu.append(cont,command('Nouvelle partie','ship',newGame,'btn'),command('Importer','data',codes),command('Options','gear',options));
    stage.append(art,menu);sheet=make('div','sheet');sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Menu du titre');sheet.setAttribute('aria-modal','true');
    body=make('div','card frame');sheet.append(body);root.append(stage,sheet);
    document.getElementById('game-shell').append(root);
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden){e.preventDefault();e.stopPropagation();close();}if(e.key==='Tab'&&!sheet.hidden){const a=[...body.querySelectorAll('button:not(:disabled),textarea')];if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a[a.length-1].focus();}else if(!e.shiftKey&&document.activeElement===a[a.length-1]){e.preventDefault();a[0].focus();}}});
  }
  DS.titleScreen={show(o){build();opts=o||{};still=!!opts.reduced;root.classList.toggle('still',still);cont.disabled=!opts.hasSave;menu.querySelectorAll('.btn')[1].classList.toggle('primary',!opts.hasSave);close();root.hidden=false;(opts.hasSave?cont:menu.querySelectorAll('.btn')[1]).focus();},hide(){if(root){close();root.hidden=true;}}};
})(window.DS);
