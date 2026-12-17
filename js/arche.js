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
  function art(name, cls = '') {
    const [file, x, y, w, h] = frames[name];
    const [width, height] = file === 'pont' ? [898, 1751] : [1254, 1254];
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
  DS.arche = { art, bindProfile };
})(window.DS);
