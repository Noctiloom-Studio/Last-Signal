/* Recette isolée du jeu EVO publié : aucun compte, aucune partie réelle. */
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const destination = path.join(root,'docs','captures-evo');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
async function run(){
  await fs.mkdir(destination,{recursive:true});
  const serveur=http.createServer(async(req,res)=>{
    try{
      const url=new URL(req.url,'http://127.0.0.1');
      const rel=decodeURIComponent(url.pathname.replace(/^\/Last-Signal\/?/,'')).replace(/^\/+/, '')||'index.html';
      const fichier=path.resolve(root,rel);
      if(!fichier.startsWith(root+path.sep))throw Error('chemin');
      res.writeHead(200,{'Content-Type':mime[path.extname(fichier)]||'application/octet-stream','Cache-Control':'no-store'});
      res.end(await fs.readFile(fichier));
    }catch{res.end()}
  });
  await new Promise(resolve=>serveur.listen(0,'127.0.0.1',resolve));
  let navigateur;
  try{
    navigateur=await chromium.launch({headless:true});
    const contexte=await navigateur.newContext({viewport:{width:390,height:844},screen:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'fr-FR',reducedMotion:'reduce',serviceWorkers:'block'});
    const page=await contexte.newPage(),erreurs=[];
    page.on('pageerror',e=>erreurs.push(e.message));
    const url='http://127.0.0.1:'+serveur.address().port+'/Last-Signal/';
    const titre=page.locator('#ls-titre');
    async function prendre(nom){
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(1000);
      assert.equal(erreurs.length,0,erreurs.join('\n'));
      await page.screenshot({path:path.join(destination,nom+'.png'),animations:'disabled'});
    }
    await page.goto(url,{waitUntil:'networkidle'});
    await titre.waitFor({state:'visible'});
    await prendre('titre');
    // La partie de démonstration est construite avec le moteur du jeu, dans un contexte Chromium vierge.
    await page.evaluate(()=>{
      const DS=window.DS, s=DS.newState();
      s.settings.motion=false;
      s.tutorial=false;
      Object.assign(s.mods,{solar:4,drone:4,collector:3,condenser:2,greenhouse:2,battery:2,lab:2,cryo:1});
      Object.assign(s.research,{cryogenics:true,hangar:true,navigation:true,gloves:true});
      Object.assign(s.flags,{scanned:true,crew:true,exps:true,nav:true});
      s.crew.total=6;
      Object.assign(s.crew.roles,{engineer:2,technician:2,botanist:1,scientist:1});
      Object.assign(s.res,{metal:500,ice:150,energy:100,oxygen:100,food:100,data:120});
      s.savedAt=Date.now();
      localStorage.setItem('dernier-signal-save',DS.serialize(s));
    });
    await page.reload({waitUntil:'networkidle'});
    await titre.waitFor({state:'visible'});
    await page.getByRole('button',{name:/Continuer/}).click();
    // Si le navigateur impose une confirmation, utiliser le bouton réel du jeu.
    const dialogue=page.locator('#plein-ecran');
    if(await dialogue.isVisible())await dialogue.getByRole('button',{name:/Activer le plein écran/}).click();
    await titre.waitFor({state:'hidden',timeout:15000});
    await dialogue.waitFor({state:'hidden',timeout:15000});
    for(const [onglet,nom] of [['ship','pont'],['modules','modules'],['research','recherche'],['crew','equipage'],['exps','expeditions']]){
      await page.evaluate(id=>window.DS.ui.go(id),onglet);
      await page.locator('#game-content[data-view="'+onglet+'"]').waitFor({state:'visible'});
      await prendre(nom);
    }
    await fs.writeFile(path.join(destination,'README.md'),'# Captures Last Signal EVO\n\nRévision du jeu : 45cf4cdaddecd6182d778252e83259539e6e732c. Chromium, viewport portrait 390 × 844 CSS, facteur 2. Captures PNG du vrai jeu, sans retouche ; titre vierge, puis partie de recette simulée dans un navigateur local isolé. Aucun compte réel, aucune progression de joueur.\n');
    await contexte.close();
  }finally{if(navigateur)await navigateur.close();serveur.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
