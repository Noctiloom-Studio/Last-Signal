/* Pont de l’ARCHE-09 — illustrations et identité du pilote, indépendantes de la partie. */
'use strict';
(function (DS) {
  // Fenêtres des planches originales en pixels. Aucune valeur ni légende de la
  // maquette n'est utilisée à la place des informations du moteur.
  const frames = {
    modules: ['atelier', 1, 200, 624, 422],
    research: ['atelier', 630, 202, 620, 420],
    crew: ['equipe', 2, 173, 622, 350],
    specimen: ['equipe', 630, 175, 620, 375],
    exps: ['route', 3, 184, 620, 379],
    nav: ['route', 632, 188, 618, 416],
    anomalies: ['signal', 4, 179, 618, 412],
    signal: ['signal', 632, 182, 618, 410],
    journal: ['bord', 3, 177, 619, 344],
    cargo: ['bord', 632, 270, 619, 372],
    options: ['menu', 632, 180, 618, 345],
    menu: ['menu', 223, 123, 399, 153],
    core: ['pont', 244, 1059, 410, 410],
    scan: ['pont', 86, 1112, 100, 95],
    drill: ['pont', 81, 1323, 113, 107],
    repair: ['pont', 718, 1117, 100, 86],
    vital: ['pont', 728, 1319, 80, 110],
    solar: ['atelier', 46, 643, 192, 112],
    drone: ['atelier', 244, 974, 143, 111],
    collector: ['atelier', 417, 975, 137, 110],
    gloves: ['atelier', 652, 648, 156, 100],
    wrecks: ['route', 25, 963, 171, 96],
    beacon: ['route', 228, 961, 162, 95],
    cloud: ['route', 430, 962, 160, 96]
  };
  const rooms = ['research', 'crew', 'exps', 'nav', 'specimen', 'anomalies', 'signal', 'options'];
  rooms.forEach((id, i) => {
    frames['menu-' + id] = ['menu', i % 2 ? 330 : 29, [296, 513, 716, 926][i >> 1], 267, 133];
  });
  DS.ROLES.forEach((role, i) => {
    frames[role.id] = ['equipe', 26, 545 + 100 * i, 101, 82];
  });
  // Un même cadrage pour le chantier, la fiche du module et la coupe du vaisseau.
  const colonnes = [0,291,562,836,1122], lignes = [0,280,560,840,1120,1402];
  const salles = ['solar','drone','ice','oxygen','greenhouse','battery','lab','extractor',
    'foundry','cryo','nanites','array','fusion','harvester','biodome','quantum','plasma','empty',
    'atelier','passerelle'];
  salles.forEach((id, i) => {
    const x = i % 4, y = Math.floor(i / 4);
    frames['salle-' + id] = ['salles', colonnes[x]+4, lignes[y]+4,
      colonnes[x+1]-colonnes[x]-8, lignes[y+1]-lignes[y]-8];
  });
  const urlSalles = typeof document !== 'undefined' && document.currentScript ? new URL('../assets/arche/salles.webp', document.currentScript.src).href : 'assets/arche/salles.webp';
  let planche;
  function chargerSalles() {
    if (planche) return;
    planche = new Image();
    planche.decoding = 'async';
    planche.fetchPriority = 'low';
    planche.src = urlSalles;
  }
  function peindreSalles(surface, pieces, echelle) {
    if (!planche?.naturalWidth) return;
    const ctx = surface.getContext('2d');
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    for (const piece of pieces) {
      if (piece.id === 'empty') continue;
      const [,x,y,w,h] = frames['salle-' + piece.id];
      // Garder les montants, les paliers lumineux et le couloir de l’équipage.
      const largeur = piece.w-4, hauteur = piece.h-6;
      const bande = Math.round(w * hauteur / largeur);
      ctx.drawImage(planche, x,y+Math.round((h-bande)/2),w,bande,
        (piece.x+2)*echelle,(piece.y+2)*echelle,largeur*echelle,hauteur*echelle);
    }
    ctx.restore();
  }
  function salle(id, cls = '') {
    const el = art('salle-' + id, 'salle ' + cls);
    if (!planche?.naturalWidth && DS.ROOMS[id]) el.style.backgroundImage = 'url("' + DS.roomURL(id) + '")';
    // Pour les bandeaux larges, réserver le premier plan à la machine entière.
    if (cls === 'room-art') el.append(el.firstElementChild.cloneNode());
    return el;
  }

  // Les recherches liées à un équipement reprennent la salle correspondante.
  const ateliers = {
    droneOpt:'drone', swarm:'drone', photo:'solar', diamond:'ice', filters:'oxygen', electro:'oxygen',
    cryogenics:'cryo', hibernation:'cryo', crops:'greenhouse', spectral:'lab', metallurgy:'foundry',
    foundry2:'foundry', graphene:'battery', deepscan:'array', navigation:'passerelle', deepDrill:'extractor',
    heavyHarvest:'harvester', fusion2:'fusion', entangle:'quantum', plasma2:'plasma', selfheal:'nanites'
  };
  function recherche(id) {
    if (id === 'gloves') return art('research', 'room-art');
    return salle(ateliers[id] || (DS.ROOMS[id] ? id : 'atelier'), 'room-art');
  }

  // Lancer le décodage des seules destinations accessibles lorsque le menu est ouvert.
  const apercus = new Map();
  function anticiper(tabs) {
    const connexion = navigator.connection;
    if (connexion?.saveData || /2g/.test(connexion?.effectiveType)) return;
    for (const {id} of tabs) {
      if (!rooms.includes(id)) continue;
      const fichier = frames[id][0];
      if (apercus.has(fichier)) continue;
      const image = new Image();
      image.fetchPriority = 'low';
      image.decoding = 'async';
      image.src = 'assets/arche/' + fichier + '.webp';
      apercus.set(fichier, image);
      image.decode().catch(() => apercus.delete(fichier));
    }
  }
  function art(name, cls = '') {
    const [file, x, y, w, h] = frames[name];
    const [width, height] = file === 'pont' ? [898, 1751] : file === 'salles' ? [1122, 1402] : [1254, 1254];
    const box = document.createElement('span'), plate = document.createElement('span');
    box.className = 'illustration ' + cls;
    box.setAttribute('aria-hidden', 'true');
    plate.style.aspectRatio = w + '/' + h;
    plate.style.width = 'max(100cqw,' + (100 * w / h) + 'cqh)';
    plate.style.backgroundImage = 'url("assets/arche/' + file + '.webp")';
    plate.style.backgroundSize = (100 * width / w) + '% ' + (100 * height / h) + '%';
    plate.style.backgroundPosition = (100 * x / (width - w)) + '% ' + (100 * y / (height - h)) + '%';
    box.append(plate);
    return box;
  }

  // Identité locale à la session, sans écriture dans la sauvegarde du jeu.
  const profile = { name: 'Nova', portrait: 0 };
  function pilot(n) {
    const icon = document.createElement('span');
    icon.className = 'pilot';
    icon.style.backgroundImage = 'url("assets/arche/pilotes.webp")';
    icon.style.backgroundPosition = n * 50 + '% center';
    return icon;
  }
  function bindProfile(button) {
    const nick = button.querySelector('b');
    function refresh() {
      nick.textContent = profile.name;
      button.firstElementChild.replaceWith(pilot(profile.portrait));
      button.setAttribute('aria-label', 'Profil de ' + profile.name + ' · Modifier');
    }
    refresh();
    button.onclick = () => {
      let choice = profile.portrait;
      const body = document.createElement('div');
      body.className = 'identity-editor';
      body.innerHTML = '<div role="group" aria-label="Portrait"></div><label>Pseudo<input maxlength="16" autocomplete="off" placeholder="Nova"></label><p>Ce profil reste actif pendant la session.</p>';
      const list = body.firstElementChild, input = body.querySelector('input');
      input.value = profile.name;
      function select(n) {
        choice = n;
        [...list.children].forEach((el, i) => el.setAttribute('aria-pressed', String(n === i)));
      }
      ['Casque', 'Commandante', 'Commandant'].forEach((name, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.setAttribute('aria-label', name);
        b.append(pilot(i));
        b.onclick = () => select(i);
        list.append(b);
      });
      select(choice);
      DS.ui.modal({ title: 'Profil joueur', icon: 'crew', body, actions: [
        { label: 'Valider', cls: 'green', fn: () => {
          profile.name = input.value.trim() || profile.name;
          profile.portrait = choice;
          refresh();
        } }, { label: 'Annuler' }
      ] });
    };
  }
  DS.arche = { get sallesPretes() { return !!planche?.naturalWidth; }, art, salle, recherche, anticiper, chargerSalles, peindreSalles, bindProfile };
})(window.DS);
