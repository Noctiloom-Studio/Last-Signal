/* Tests de Last Signal : lancés par « npm test » et par GitHub Actions avant toute publication.
   Règles du propriétaire (29 novembre 2026) : le jeu doit passer tous ses tests sans erreur ; aucun test ne
   s'affaiblit ou ne se désactive pour passer ; toute modification de la sauvegarde exige l'accord du propriétaire.
   Ces tests ne modifient jamais la sauvegarde : ils lisent le moteur et ses fonctions pures (DS.sanitize, DS.serialize). */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const racine = path.join(__dirname, '..');
const lire = (...p) => fs.readFileSync(path.join(racine, ...p), 'utf8');
const existe = (...p) => fs.existsSync(path.join(racine, ...p));

// Moteur chargé dans un contexte isolé, sans navigateur (comme tools/simulation.js).
function chargerMoteur() {
  const ctx = { console, Math, Date, JSON, Object, Array, Set, Number, String, isFinite };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ['data.js', 'engine.js']) vm.runInContext(lire('js', f), ctx, { filename: f });
  return ctx.DS;
}

// ---------------------------------------------------------------------------------------------- syntaxe
test('tous les scripts du jeu et des outils sont syntaxiquement valides', () => {
  const fichiers = [
    ...fs.readdirSync(path.join(racine, 'js')).filter(f => f.endsWith('.js')).map(f => path.join('js', f)),
    ...fs.readdirSync(path.join(racine, 'tools')).filter(f => f.endsWith('.js')).map(f => path.join('tools', f)),
    'sw.js', 'noctiloom-pwa.js'
  ];
  assert.ok(fichiers.length >= 12, 'des fichiers manquent : ' + fichiers.length);
  for (const f of fichiers) {
    assert.doesNotThrow(() => new vm.Script(lire(f), { filename: f }), 'erreur de syntaxe dans ' + f);
  }
});

// ---------------------------------------------------------------------------------------------- fichiers et installation
test('index.html : tous les scripts, feuilles de style et images locaux existent', () => {
  const html = lire('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map(m => m[1]).filter(r => !/^(https?:)?\/\//.test(r));
  assert.ok(refs.length >= 12, 'références trouvées : ' + refs.length);
  for (const r of refs) assert.ok(existe(r), 'fichier référencé introuvable : ' + r);
});

test('style.css : les images référencées existent', () => {
  const css = lire('css', 'style.css');
  const urls = [...css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].map(m => m[1]).filter(u => !/^(data:|https?:|#)/.test(u));
  for (const u of urls) assert.ok(fs.existsSync(path.join(racine, 'css', u)), 'image introuvable depuis css/ : ' + u);
});

test('installation : manifeste, icônes et service worker conformes à la plateforme', () => {
  const manifeste = JSON.parse(lire('manifest.webmanifest'));
  assert.equal(manifeste.id, '/Last-Signal/', 'l’identifiant doit être propre au jeu (sinon confusion avec la boutique)');
  assert.equal(manifeste.start_url, './');
  assert.equal(manifeste.scope, './');
  for (const icone of manifeste.icons) {
    const png = fs.readFileSync(path.join(racine, icone.src));
    assert.equal(png.slice(1, 4).toString(), 'PNG', icone.src + ' n’est pas un PNG');
    const [l, h] = icone.sizes.split('x').map(Number);
    assert.equal(png.readUInt32BE(16), l, 'largeur de ' + icone.src);
    assert.equal(png.readUInt32BE(20), h, 'hauteur de ' + icone.src);
  }
  const sw = lire('sw.js');
  assert.match(sw, /const JEU = 'last-signal';/, 'le cache du service worker doit porter le nom du jeu');
  assert.match(sw, /startsWith\(PREFIXE\)/, 'le service worker ne doit supprimer que les caches de ce jeu');
});

test('publication : le workflow Pages copie tous les fichiers nécessaires pour jouer', () => {
  const pages = lire('.github', 'workflows', 'pages.yml');
  for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'noctiloom-pwa.js']) assert.ok(pages.includes(f), f + ' n’est pas copié par pages.yml');
  assert.match(pages, /cp -r css js assets icons/);
  assert.ok(/needs:\s*tests/.test(pages), 'la publication doit dépendre du job « tests »');
});

test('aucun numéro de version n’est affiché dans la page du jeu', () => {
  const visible = lire('index.html').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  assert.ok(!/\bv\s?\d+\.\d+(\.\d+)?\b/i.test(visible), 'un numéro de version apparaît dans index.html');
});

// ---------------------------------------------------------------------------------------------- moteur
function nombresFinis(valeur, chemin = 's') {
  if (typeof valeur === 'number') { assert.ok(Number.isFinite(valeur), chemin + ' vaut ' + valeur); return; }
  if (valeur && typeof valeur === 'object') for (const k of Object.keys(valeur)) nombresFinis(valeur[k], chemin + '.' + k);
}

test('moteur : une longue partie reste cohérente (aucune valeur infinie ou négative)', () => {
  const DS = chargerMoteur();
  const s = DS.newState();
  for (let i = 0; i < 20 * 60 * 2; i++) { if (i % 4 === 0) DS.salvage(s); DS.tick(s, 0.5); }
  nombresFinis(s);
  for (const r of Object.keys(s.res)) assert.ok(s.res[r] >= 0, 'ressource négative : ' + r);
  assert.ok(s.hull >= 0 && s.hull <= 100, 'coque hors limites : ' + s.hull);
  const rapport = DS.offline(s, 3600);
  nombresFinis(rapport, 'rapport');
  nombresFinis(s);
});

// ---------------------------------------------------------------------------------------------- sauvegarde (lecture seule)
test('sauvegarde : les données invalides sont refusées', () => {
  const DS = chargerMoteur();
  for (const mauvais of [null, undefined, 42, 'texte', {}, { res: 'x' }, []]) {
    assert.throws(() => DS.sanitize(mauvais), /invalide/i, 'accepté à tort : ' + JSON.stringify(mauvais));
  }
});

test('sauvegarde : des valeurs hostiles sont ramenées à des valeurs saines', () => {
  const DS = chargerMoteur();
  const s = DS.sanitize({
    res: { metal: NaN, ice: Infinity, data: -50, energy: 'beaucoup', oxygen: null },
    hull: -5, sector: 1e12, jumps: -3, echoes: 'x', mods: { inconnu: 5, __proto__: { x: 1 } }, crew: { total: -9, roles: { engineer: 1e9 } }
  });
  nombresFinis(s);
  for (const r of Object.keys(s.res)) assert.ok(s.res[r] >= 0);
  assert.ok(s.hull >= 0 && s.hull <= 100);
  assert.ok(s.sector <= 1000 && s.sector >= 0);
  assert.ok(!('inconnu' in s.mods), 'un module inconnu a été conservé');
  assert.ok(s.crew.total >= 1);
});

test('sauvegarde : enregistrer puis recharger conserve la progression', () => {
  const DS = chargerMoteur();
  const s = DS.newState();
  for (let i = 0; i < 4000; i++) { if (i % 3 === 0) DS.salvage(s); DS.tick(s, 0.5); }
  s._c = { temporaire: true };
  const texte = DS.serialize(s);
  assert.ok(!texte.includes('temporaire'), 'les champs privés (préfixe _) ne doivent pas être enregistrés');
  const r = DS.sanitize(JSON.parse(texte));
  for (const champ of ['sector', 'jumps', 'echoes', 'echoesEarned', 'mods', 'research', 'archives', 'flags', 'crew']) {
    assert.deepEqual(r[champ], s[champ], 'champ modifié par l’aller-retour : ' + champ);
  }
  assert.equal(r.signal.earned, s.signal.earned);
  assert.equal(r.res.metal, s.res.metal);
});

test('sauvegarde : une sauvegarde existante (format v2) se recharge à l’identique', () => {
  // Jeu d’essai figé : si ce test échoue, une modification empêcherait peut-être de relire les sauvegardes des joueurs.
  // Toute modification qui touche à la sauvegarde exige l’accord préalable du propriétaire.
  const DS = chargerMoteur();
  const ancienne = {
    v: 2, created: 1700000000000, savedAt: 1700003600000,
    res: { metal: 1234567, ice: 4321 }, hull: 80, mods: {}, research: {},
    crew: { total: 4, roles: { engineer: 1 } },
    flags: {}, seen: { metal: true }, run: { metal: 5000, time: 600 },
    sector: 3, jumps: 3, echoes: 5, echoesEarned: 12, archives: {},
    specimen: { found: false, xp: 0, level: 0 },
    anomaly: { active: null, done: {} },
    signal: { fragments: 2, earned: 7, emissions: 1, upg: {}, antenna: 0, won: false }
  };
  const s = DS.sanitize(JSON.parse(JSON.stringify(ancienne)));
  assert.equal(s.res.metal, 1234567);
  assert.equal(s.res.ice, 4321);
  assert.equal(s.hull, 80);
  assert.equal(s.sector, 3);
  assert.equal(s.jumps, 3);
  assert.equal(s.echoes, 5);
  assert.equal(s.echoesEarned, 12);
  assert.equal(s.crew.total, 4);
  assert.equal(s.crew.roles.engineer, 1);
  assert.equal(s.signal.fragments, 2);
  assert.equal(s.signal.earned, 7);
  assert.equal(s.signal.emissions, 1);
  assert.equal(s.created, 1700000000000);
});

// ---------------------------------------------------------------------------------------------- équilibrage
test('équilibrage : la simulation reste identique à la référence (mécaniques intactes)', () => {
  const sortie = execFileSync(process.execPath, ['tools/simulation.js', '0.75', '3'], { cwd: racine, encoding: 'utf8' });
  const reference = lire('tools', 'simulation-reference.txt');
  assert.equal(sortie, reference, 'la simulation diffère de tools/simulation-reference.txt : une mécanique a été modifiée ; ' +
    'si c’est voulu, régénérer la référence après accord du propriétaire (npm run simulation > tools/simulation-reference.txt)');
});

// ---------------------------------------------------------------------------------------------- contrats graphiques
test('graphismes : les fonctions, icônes et salles attendues par le jeu existent', () => {
  const sources = fs.readdirSync(path.join(racine, 'js')).filter(f => f.endsWith('.js')).map(f => lire('js', f)).join('\n');
  const API = ['DS.Forge', 'DS.makeRamp', 'DS.forgeBayer', 'DS.spriteURL', 'DS.icon', 'DS.SPRITE_NAMES', 'DS.spriteTools', 'DS.crystal',
    'DS.ROOMS', 'DS.roomURL', 'DS.drawRoom', 'DS.SHIP_ROOM', 'DS.shipSpec', 'DS.shipKey', 'DS.buildShip', 'DS.drawShipFX',
    'DS.drawPlanet', 'DS.planetURL', 'DS.Scene', 'DS.drawSpecimen'];
  const manquantes = API.filter(a => !new RegExp(a.replace('.', '\\.') + '\\s*=').test(sources));
  assert.deepEqual(manquantes, [], 'fonctions graphiques introuvables');
  const sprites = lire('js', 'sprites.js');
  const ICONES = ['alloy', 'anomaly', 'antenna', 'check', 'clock', 'cloud', 'crew', 'cryo', 'data', 'debris', 'echo', 'energy', 'flask', 'food',
    'fragment', 'gear', 'heart', 'hull', 'ice', 'journal', 'lock', 'mail', 'map', 'metal', 'oxygen', 'pickaxe', 'planet', 'play', 'radar',
    'scan', 'ship', 'specimen', 'star', 'target', 'tools', 'wrench'];
  assert.deepEqual(ICONES.filter(n => !new RegExp('\\bS\\.' + n + '\\s*=').test(sprites)), [], 'icônes manquantes');
  const SALLES = ['solar', 'drone', 'ice', 'oxygen', 'greenhouse', 'battery', 'lab', 'extractor', 'foundry', 'cryo', 'nanites', 'array',
    'fusion', 'harvester', 'biodome', 'quantum', 'plasma', 'empty'];
  assert.deepEqual(SALLES.filter(n => !new RegExp('\\b' + n + ':\\s*\\{\\s*light').test(sources)), [], 'salles manquantes');
});

// ---------------------------------------------------------------------------------------------- ergonomie (LS-05)
// Pas de navigateur de test : ces contrôles vérifient que les protections d'ergonomie restent en place.
test('ergonomie : les boutons du stepper ne reçoivent plus la largeur minimale des pieds de carte', () => {
  const css = lire('css', 'style.css');
  assert.ok(/\.catalogue-page \.card \.foot > \.btn\s*\{\s*min-width:96px/.test(css), 'la règle min-width:96px doit viser .foot > .btn seulement');
  assert.ok(!/\.catalogue-page \.card \.foot \.btn\s*\{/.test(css), 'règle trop large : elle écrase les boutons − / + de l’équipage');
});

test('ergonomie : les écrans à zones réservées ont un défilement de secours et un mode paysage', () => {
  const css = lire('css', 'style.css');
  assert.ok(/minmax\(min-content,1fr\)/.test(css), 'défilement de secours des écrans réservés absent');
  assert.ok(/orientation:landscape\)\s*and\s*\(max-height:520px\)/.test(css), 'mode paysage compact absent');
  assert.ok(/\.toasts\s*\{[^}]*top:calc\(var\(--top-h/.test(css), 'les notifications doivent rester sous la barre du haut');
});

test('ergonomie : fenêtres inertes en arrière-plan, texte des statistiques regroupé, scène adaptée à sa zone', () => {
  const ui = lire('js', 'ui.js'), scene = lire('js', 'scene.js');
  assert.ok(/\.inert\s*=\s*on/.test(ui) && /setBackgroundInert\(true\)/.test(ui), 'la fenêtre modale doit rendre le jeu inerte');
  assert.ok(/groupStatText/.test(ui), 'regroupement du texte des lignes .stat absent');
  assert.ok(/setAspect\(a\)/.test(scene) && /ui\.scene\.setAspect/.test(ui), 'adaptation de la scène à sa zone absente');
});

// ---------------------------------------------------------------------------------------------- mobile (LS-06)
test('mobile : les catalogues affichent autant de cartes que la hauteur le permet (état d’interface seulement)', () => {
  const ui = lire('js', 'ui.js'), css = lire('css', 'style.css');
  assert.ok(/slice\(page,\s*page\+per\)/.test(ui) && /const fit = \(\) =>/.test(ui), 'pagination adaptative absente');
  assert.ok(/page\+per>=items\(\)\.length/.test(ui), 'le bouton suivant doit tenir compte du nombre de cartes affichées');
  assert.ok(!/localStorage|dernier-signal-save/.test(ui.slice(ui.indexOf('function catalogue('), ui.indexOf('// ---------- Modules'))), 'la pagination ne doit rien écrire dans la sauvegarde');
  assert.ok(/LS-06/.test(css) && /\[data-view="exps"\]/.test(css), 'règles mobiles LS-06 absentes');
});

// ---------------------------------------------------------------------------------------------- mobile paysage (LS-07)
test('mobile paysage : cartes de catalogue sur deux colonnes et titres redondants masqués', () => {
  const css = lire('css', 'style.css');
  assert.ok(/LS-07/.test(css), 'bloc LS-07 absent');
  const bloc = css.slice(css.indexOf('LS-07'));
  assert.ok(/orientation:landscape\)\s*and\s*\(max-height:520px\)/.test(bloc), 'media query paysage LS-07 absente');
  assert.ok(/\.catalogue-page \.card:has\(> \.foot\)\s*\{[^}]*grid-template-columns:minmax\(0,1fr\) auto/.test(bloc), 'cartes en deux colonnes absentes');
  assert.ok(/\.view-head:not\(:has\(\.toolbar\)\)\s*\{\s*display:none/.test(css), 'titre redondant non masqué en paysage');
});

// ---------------------------------------------------------------------------------------------- portrait obligatoire (LS-08)
test('portrait obligatoire : un écran de consigne remplace le jeu en paysage sur appareil tactile', () => {
  const css = lire('css', 'style.css'), ui = lire('js', 'ui.js');
  assert.ok(/orientation:landscape\)\s*and\s*\(pointer:coarse\)\s*and\s*\(max-height:520px\)\s*\{\s*#rotate-lock\s*\{[^}]*display:flex/.test(css), 'écran « Tournez votre appareil » absent du CSS');
  assert.ok(/#rotate-lock\s*\{\s*display:none;?\s*\}/.test(css), 'l’écran de consigne doit être masqué par défaut (ordinateur, portrait)');
  assert.ok(/function guardPortrait\(\)/.test(ui) && /id:\s*'rotate-lock'/.test(ui), 'création de l’écran de consigne absente');
  assert.ok(/\.inert\s*=\s*mq\.matches/.test(ui), 'le jeu doit être inerte derrière l’écran de consigne');
});

// ---------------------------------------------------------------------------------------------- confort tactile (LS-09)
test('confort tactile : focus sans défilement, boutons d’action collants, carte centrée, appui répété sans sélection', () => {
  const ui = lire('js', 'ui.js'), css = lire('css', 'style.css');
  assert.ok(/first\.focus\(\{\s*preventScroll:\s*true\s*\}\)/.test(ui) && /box\.scrollTop\s*=\s*0/.test(ui), 'le focus d’ouverture ne doit pas faire défiler la fenêtre');
  assert.ok(/\.node\.cur/.test(ui) && /strip\.scrollLeft\s*=/.test(ui), 'la carte stellaire doit centrer le secteur actuel');
  const bloc = css.slice(css.indexOf('LS-09'));
  assert.ok(/\.modal \.m-actions\s*\{[^}]*position:sticky/.test(bloc), 'boutons d’action de fenêtre non collants');
  assert.ok(/\.modal h2\s*\{\s*padding-right:48px/.test(bloc), 'le titre peut passer sous la croix');
  assert.ok(/user-select:none/.test(bloc) && /text-size-adjust:100%/.test(bloc), 'protections d’appui répété absentes');
});

// ---------------------------------------------------------------------------------------------- lisibilité mobile (LS-10)
test('lisibilité mobile : barre de ressources, barre du bas et actions à 11 px minimum', () => {
  const css = lire('css', 'style.css');
  const bloc = css.slice(css.indexOf('LS-10'));
  assert.ok(/\.res-name,\s*\.game-shell \.res-rate\s*\{\s*font-size:11px/.test(bloc), 'ressources sous 11 px');
  assert.ok(/\.nav-btn\s*\{\s*font-size:11px/.test(bloc), 'barre du bas sous 11 px');
  assert.ok(/\.act small[^{]*\{\s*font-size:11px/.test(bloc), 'sous-titres d’actions sous 11 px');
  assert.ok(/@media \(max-width:340px\)/.test(bloc), 'resserrage des écrans de 320 px absent');
});

// ---------------------------------------------------------------------------------------------- boutons, textures, formulations (LS-11)
test('interface : « Améliorer » après le niveau 0, carte payable repérée, barres texturées, états inactifs', () => {
  const ui = lire('js', 'ui.js'), css = lire('css', 'style.css');
  assert.ok(/\(s\.mods\[m\.id\] \|\| 0\) > 0 \? 'Améliorer' : 'Installer'/.test(ui), 'le bouton de module doit dire « Améliorer » une fois installé');
  const bloc = css.slice(css.indexOf('LS-11'));
  assert.ok(/\.card:has\(> \.foot \.btn:not\(:disabled\)\)/.test(bloc), 'carte payable non repérée');
  assert.ok(/repeating-linear-gradient/.test(bloc), 'texture de barre absente');
  assert.ok(/\.btn:disabled\s*\{\s*border-style:dashed/.test(bloc), 'état désactivé non distinct');
});

// ---------------------------------------------------------------------------------------------- système « verre sombre » (LS-12)
test('modernisation : système de design en verre, sans bordures en image, mouvement réduit respecté', () => {
  const css = lire('css', 'style.css'), ui = lire('js', 'ui.js');
  const bloc = css.slice(css.indexOf('LS-12'));
  assert.ok(/\.game-shell \.frame\s*\{[^}]*border-image:none[^}]*border-radius:var\(--g-r\)/.test(bloc), 'les panneaux doivent être arrondis, sans bordure en image');
  assert.ok(/:is\(\.btn,\.act,\.nav-btn,\.choice,\.tool-btn,\.sector-card,\.m-close\)\s*\{[^}]*border-image:none/.test(bloc), 'boutons encore biseautés');
  assert.ok(/backdrop-filter:blur/.test(bloc), 'verre dépoli absent');
  assert.ok(/prefers-reduced-motion:reduce/.test(bloc), 'mouvement réduit non respecté dans le nouveau système');
  assert.ok(/B\.hide\(pager/.test(ui), 'pager vide non masqué');
});

// ---------------------------------------------------------------------------------------------- cartes d'amélioration repensées (LS-13)
test('cartes : effet avant → après, achat en un bouton avec le coût dedans, sélecteur de quantité segmenté', () => {
  const css = lire('css', 'style.css'), ui = lire('js', 'ui.js');
  const bloc = css.slice(css.indexOf('LS-13'));
  assert.ok(/function effectRows\(/.test(ui) && /fx-arrow/.test(ui), 'effet avant → après absent');
  assert.ok(/class: 'btn green buy'[^\n]*label, costs\)/.test(ui), 'le coût doit être dans le bouton d’achat des modules');
  assert.ok(/class: 'btn orange buy'/.test(ui), 'le coût doit être dans le bouton de recherche');
  assert.ok(/toolbar seg/.test(ui) && /\.toolbar\.seg/.test(bloc), 'sélecteur de quantité non segmenté');
  assert.ok(/\.btn\.buy\s*\{[^}]*min-height:52px/.test(bloc), 'bouton d’achat sous 44 px');
});

// ---------------------------------------------------------------------------------------------- console de vaisseau (LS-14)
test('console : cadres à coins coupés, ressources en jauges tactiles, vaisseau cible, un seul module verrouillé', () => {
  const css = lire('css', 'style.css'), ui = lire('js', 'ui.js');
  const bloc = css.slice(css.indexOf('LS-14'));
  assert.ok(/--g-chamfer:\s*polygon\(/.test(bloc) && /clip-path:var\(--g-chamfer\)/.test(bloc), 'cadres à coins coupés absents');
  assert.ok(/\.res \.res-name, \.game-shell \.res \.res-rate\s*\{[^}]*clip:rect\(0 0 0 0\)/.test(bloc), 'nom et débit doivent rester accessibles mais masqués');
  assert.ok(/tile\.setAttribute\('role', 'button'\)/.test(ui) && /ui\.modal\(\{ title: RES\[r\]\.name/.test(ui), 'le détail d’une ressource doit s’ouvrir au toucher');
  assert.ok(/class: 'scene-hint'/.test(ui) && /class: 'next-goal'/.test(ui), 'indice du vaisseau ou prochaine amélioration absents');
  assert.ok(/\.slice\(0, 1\)/.test(ui), 'un seul module verrouillé doit être visible');
  assert.ok(/\[1, 10, 100, 'max'\]/.test(ui), 'sélecteur ×100 absent');
  assert.ok(/prefers-reduced-motion:reduce\) \{ \.game-shell \.scene-hint \{ animation:none/.test(bloc), 'mouvement réduit non respecté pour l’indice');
});

test('ARCHE-09 : chaque salle, raccourci et poste possède une illustration locale', () => {
  const DS = chargerMoteur();
  const document = { createElement: () => ({
    style: {}, setAttribute() {}, append(enfant) { this.enfant = enfant; }
  }) };
  vm.runInNewContext(lire('js', 'arche.js'), { window: { DS }, document });
  for (const module of DS.MODULES) {
    const salle = DS.arche.art('salle-' + module.room);
    assert.match(salle.enfant.style.backgroundImage, /salles\.webp/, module.name);
  }
  const noms = ['core', 'scan', 'drill', 'repair', 'vital', 'menu', 'cargo',
    'solar', 'drone', 'collector', 'gloves', 'wrecks', 'beacon', 'cloud'];
  for (const { id } of DS.TABS) {
    if (id !== 'ship') noms.push(id);
    if (!['ship', 'modules', 'journal'].includes(id)) noms.push('menu-' + id);
  }
  for (const role of DS.ROLES) noms.push(role.id);
  for (const nom of noms) {
    const { backgroundImage, backgroundPosition } = DS.arche.art(nom).enfant.style;
    const chemin = backgroundImage.match(/^url\("(.+)"\)$/)[1];
    assert.ok(existe(chemin), nom + ' : ' + chemin);
    assert.doesNotMatch(backgroundPosition, /NaN|Infinity/, nom);
  }
  assert.ok(existe('assets', 'arche', 'pilotes.webp'));
});

test('ARCHE-09 : planches, titre et deux tuiles WebP pour chaque panorama', () => {
  const fichiers = ['arche/icones', 'arche/salles', 'arche/coque', 'arche/blindage', 'title/reborn'];
  for (const nom of fs.readdirSync(path.join(racine, 'assets'))) {
    if (/^fond-[a-z]+-[12]\.png$/.test(nom)) fichiers.push('panoramas/' + nom.slice(0, -4));
  }
  for (const nom of fichiers) {
    const data = fs.readFileSync(path.join(racine, 'assets', nom + '.webp'));
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', nom);
  }
});

test('équipage en coupe, postes, binômes et mouvement réduit', () => {
  const DS = chargerMoteur();
  vm.runInNewContext(lire('js', 'equipage.js'), { window: { DS } });
  const { repartir, avancer } = DS.equipage;
  const salles = ['solar', 'lab', 'greenhouse', 'foundry'].map(id => ({ id, w: 44, h: 30 }));
  const crew = { total: 4, roles: { engineer: 1, technician: 1, botanist: 1, scientist: 1 } };
  assert.equal(repartir([], crew).length, 0);
  assert.deepEqual(Object.fromEntries(repartir(salles, crew).map(w => [w.role, w.room.id])),
    { engineer: 'foundry', technician: 'solar', botanist: 'greenhouse', scientist: 'lab' });
  const duo = repartir(salles.slice(0, 1), crew);
  assert.equal(duo.length, 2);
  const poses = new Set();
  for (let i=0; i<600; i++) {
    duo.forEach(w => poses.add(avancer(w, 1/30)));
    assert.ok(duo[0].x >= 8 && duo[1].x <= 36 && duo[1].x-duo[0].x >= 16);
  }
  assert.equal(poses.size, 6);
  const avant = JSON.stringify(duo);
  duo.forEach(w => avancer(w, 0));
  assert.equal(JSON.stringify(duo), avant);
});

test('ARCHE-09 garde sa silhouette et toutes ses salles avec les recherches débloquées', () => {
  const DS = chargerMoteur();
  DS.makeRamp = () => {};
  const ctx = { window: { DS } };
  for (const f of ['coque.js', 'ship.js']) vm.runInNewContext(lire('js', f), ctx);
  for (let n=0; n<=DS.MODULES.length; n++) {
    const s = DS.newState();
    for (const m of DS.MODULES.slice(0,n)) s.mods[m.id] = 60;
    const avant = DS.shipSpec(s);
    for (const recherche of DS.RESEARCH) s.research[recherche.id] = true;
    s.signal.antenna = 3;
    s.archives.shield = 3;
    const apres = DS.shipSpec(s);
    assert.deepEqual(apres,avant);
    assert.ok(apres.drones <= 3);
    const plan = DS.coque.plan(apres);
    assert.equal(plan.rooms.filter(r => r.id !== 'empty').length,n);
    assert.ok(plan.cols <= 6 && plan.W/plan.H < 3);
    const positions = new Set();
    for (const r of plan.rooms) {
      assert.ok(r.x >= plan.bx && r.x+r.w <= plan.bx+plan.bodyW);
      assert.ok(r.y >= plan.by && r.y+r.h <= plan.by+plan.bodyH);
      positions.add([r.x,r.y].join(','));
    }
    assert.equal(positions.size,plan.rooms.length);
    s.specimen.found = true;
    s.specimen.level = 25;
    assert.equal(DS.shipSpec(s).cocoon,4);
  }
});

// La décision du 17 décembre remplace l'obligation précédente ; le manifeste
// d'installation portrait et tous les autres contrôles restent inchangés.
function contextePleinEcran({support=true,refus=false,installe=false,prefixe=false}={}) {
  const DS={}, actions={}, modes={}, classes=new Map(), boutons=[];
  const btn=()=>({hidden:true,title:'',attrs:{},classList:{toggle(n,v){this[n]=v;}},setAttribute(n,v){this.attrs[n]=v;},addEventListener(n,f){this[n]=f;}});
  const header=btn(),titre=btn();boutons.push(header,titre);
  let requetes=0,sorties=0,alertes=0;
  DS.emit=()=>alertes++;
  const jeu={classList:{toggle(n,v){classes.set(n,v);}}};
  const page={};
  const document={documentElement:page,fullscreenEnabled: support?undefined:false,
    getElementById:id=>id==='game-shell'?jeu:id==='immersive-toggle'?header:null,
    addEventListener:(n,f)=>actions[n]=f};
  const changement=prefixe?'webkitfullscreenchange':'fullscreenchange';
  const prop=prefixe?'webkitFullscreenElement':'fullscreenElement';
  if(support){
    page[prefixe?'webkitRequestFullscreen':'requestFullscreen']=function(){
      assert.equal(this,page);requetes++;
      if(refus)return Promise.reject(Error('refus'));
      document[prop]=page;actions[changement]();return Promise.resolve();
    };
    document[prefixe?'webkitExitFullscreen':'exitFullscreen']=function(){
      assert.equal(this,document);sorties++;document[prop]=null;actions[changement]();return Promise.resolve();
    };
  }
  const window={DS,addEventListener:(n,f)=>actions[n]=f};
  vm.runInNewContext(lire('js','plein-ecran.js'),{document,window,navigator:{},matchMedia:q=>(modes[q]??={matches:installe&&q.includes('standalone')})});
  DS.pleinEcran.lier(titre);
  return {DS,actions,document,header,titre,classes,prop,changement,get requetes(){return requetes},get sorties(){return sorties},get alertes(){return alertes}};
}
test('plein écran facultatif : démarrage sans geste ni demande, installation portrait conservée',()=>{
  const manifeste=JSON.parse(lire('manifest.webmanifest'));
  assert.equal(manifeste.display,'fullscreen');assert.equal(manifeste.orientation,'portrait');
  const c=contextePleinEcran();let entrees=0;
  c.DS.pleinEcran.jouer(()=>entrees++);c.DS.pleinEcran.jouer(()=>entrees++,false);
  assert.equal(entrees,1);assert.equal(c.requetes,0);
  assert.equal(c.header.hidden,false);assert.equal(c.titre.hidden,false);
  assert.equal(c.header.attrs['aria-pressed'],'false');
});
test('plein écran facultatif : bouton titre et cockpit synchronisés, sortie native et reprise sans redémarrage',async()=>{
  const c=contextePleinEcran();let entrees=0;
  c.titre.click();await Promise.resolve();
  assert.equal(c.requetes,1);assert.equal(c.header.attrs['aria-pressed'],'true');
  assert.match(c.titre.title,/Quitter/);
  c.DS.pleinEcran.jouer(()=>entrees++);
  c.header.click();await Promise.resolve();assert.equal(c.sorties,1);
  assert.equal(c.titre.attrs['aria-pressed'],'false');
  c.header.click();await Promise.resolve();c.document[c.prop]=null;c.actions[c.changement]();
  assert.equal(c.header.attrs['aria-pressed'],'false');assert.equal(c.classes.get('en-plein-ecran'),false);
  c.actions.pageshow({persisted:true});assert.equal(entrees,1);assert.equal(c.requetes,2);
});
test('refus du navigateur, absence d’API ou PWA installée : jamais de blocage de la partie',async()=>{
  const r=contextePleinEcran({refus:true});let entrees=0;
  r.DS.pleinEcran.jouer(()=>entrees++);r.header.click();await Promise.resolve();
  assert.equal(r.alertes,1);assert.equal(r.header.attrs['aria-pressed'],'false');assert.equal(entrees,1);
  for(const opts of [{support:false},{installe:true}]){
    const c=contextePleinEcran(opts);assert.equal(c.header.hidden,true);assert.equal(c.titre.hidden,true);
    c.DS.pleinEcran.jouer(()=>entrees++);assert.equal(c.requetes,0);
    assert.equal(c.classes.get('en-plein-ecran'),!!opts.installe);
  }
  assert.equal(entrees,3);
});
test('API WebKit préfixée : entrée et sortie sur demande explicite',async()=>{
  const c=contextePleinEcran({prefixe:true});c.titre.click();await Promise.resolve();
  assert.equal(c.header.attrs['aria-pressed'],'true');c.header.click();await Promise.resolve();
  assert.equal(c.header.attrs['aria-pressed'],'false');assert.equal(c.requetes,1);assert.equal(c.sorties,1);
});
test('les deux commandes sont accessibles et aucun écran de plein écran obligatoire ne subsiste',()=>{
  const html=lire('index.html'),titre=lire('js','titre.js'),css=lire('assets','arche','interface.css');
  assert.match(html,/id="immersive-toggle"[^>]+aria-label="Passer en plein écran"/);
  assert.doesNotMatch(html,/id="plein-ecran"/);
  assert.match(titre,/DS\.pleinEcran\?\.lier\(immersive\)/);
  assert.match(css,/\.immersive-toggle\[hidden\]/);
});
