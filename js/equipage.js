/* Astronautes du pont en coupe. Les tenues reflètent les affectations du jeu. */
'use strict';
(function (DS) {
  const tenues = {
    engineer: ['#ffb631', '#ce5016'],
    technician: ['#56ccff', '#2b66c8'],
    botanist: ['#b2f462', '#268962'],
    scientist: ['#efaaff', '#9555cf'],
    libre: ['#fff8df', '#839cba']
  };
  const casque = [
    '...######...',
    '..#wwwwaa#..',
    '.#wwwssssa#.',
    '.#ws######s#',
    '.#s#hhttcc##',
    '.#a#tcccbn##',
    '.#d#cbbnnn#.',
    '..#s######..',
    '...#ssss#...'
  ];
  const cache = new Map();
  // Une seule fabrication par tenue et par pose, indépendamment du nombre de salles.
  function sprite(role, pose, geste) {
    const cle = role + pose + geste;
    if (cache.has(cle)) return cache.get(cle);
    const cv = document.createElement('canvas');
    cv.width = 16;
    cv.height = 19;
    const c = cv.getContext('2d');
    const [a,d] = tenues[role];
    const palette = { '#': '#060c1c', w: '#fffaf3', s: '#a1b5d3', n: '#153052',
      b: '#056198', c: '#00c6e4', t: '#78fcff', h: '#ffffff', a, d };
    const bloc = (x,y,w,h,k) => { c.fillStyle = palette[k]; c.fillRect(x,y,w,h); };
    const pas = [0,-1,0,1,0,0][pose];
    const haut = pose === 2 || pose === 4 ? 0 : 1;
    // Bottes, semelles et genou fléchi au passage du pied d’appui.
    for (const sens of [-1,1]) {
      const x = 6 + sens * (2 + pas);
      const y = 13 - Number(pose === (sens < 0 ? 2 : 4));
      bloc(x,y,4,6,'#'); bloc(x+1,y+1,2,2,sens < 0 ? 'a' : 'd');
      bloc(x+1,y+3,3,1,'s'); bloc(x+1,y+4,4,1,'#');
    }
    c.translate(0,haut);
    bloc(2,8,10,6,'#'); bloc(2,9,2,4,'s'); bloc(2,10,2,2,'d');
    bloc(5,9,6,4,'a'); bloc(8,10,3,2,'n'); bloc(9,10,2,1,'t');
    bloc(5,13,6,1,'n'); bloc(9,13,1,1,'w');
    // Au poste de travail, le geste et l’outil dépendent de la tenue.
    if (pose === 5) {
      if (role === 'engineer') {
        bloc(13,7-geste,2,6,'#'); bloc(12,6-geste,4,3,'s');
        bloc(13,6-geste,2,1,'n'); bloc(11,10-geste,4,2,'w');
      } else if (role === 'botanist') {
        bloc(12,10+geste,4,3,'n'); bloc(14,7+geste,1,4,'a');
        bloc(12,8+geste,2,2,'d'); bloc(15,7+geste,1,2,'a');
        bloc(11,11+geste,3,2,'w');
      } else {
        bloc(12,7,4,6,'#'); bloc(13,8,2,3,'b'); bloc(13,8+geste,2,1,'t');
        bloc(11,11-geste,3,2,'w');
      }
    } else {
      bloc(10-pas,10,3,4,'#'); bloc(11-pas,11,1,2,'s');
    }
    bloc(4+pas,9,4,5,'#'); bloc(5+pas,9,2,2,'a'); bloc(5+pas,11,2,1,'d');
    bloc(5+pas,12,2,1,'w');
    casque.forEach((ligne,y) => {
      for (let x=0; x<ligne.length; x++) if (ligne[x] !== '.') bloc(x+2,y,1,1,ligne[x]);
    });
    cache.set(cle,cv);
    return cv;
  }

  // Privilégier les salles du métier, puis les autres places libres.
  const postes = {
    engineer: ['drone','extractor','foundry','harvester','nanites'],
    technician: ['solar','ice','battery','fusion','plasma'],
    botanist: ['greenhouse','oxygen','biodome'],
    scientist: ['lab','array','quantum','cryo']
  };
  function repartir(salles, crew) {
    const n = Math.min(crew.total, salles.length * 2);
    const personnes = [];
    for (const [role, ids] of Object.entries(postes)) {
      for (let i=0; i<crew.roles[role] && personnes.length<n; i++) personnes.push({ role, ids });
    }
    while (personnes.length < n) personnes.push({ role: 'libre', ids: [] });
    for (let debut=0; debut<n; debut+=salles.length) {
      const groupe = personnes.slice(debut, debut+salles.length);
      const libres = salles.slice();
      for (const w of groupe) {
        const indice = libres.findIndex(salle => w.ids.includes(salle.id));
        if (indice >= 0) w.room = libres.splice(indice,1)[0];
      }
      // Répartir les personnes libres entre les ponts, même sur une grande nef.
      const attente = groupe.filter(w => !w.room);
      attente.forEach((w,i) => {
        w.room = libres[Math.floor((i+0.5)*libres.length/attente.length)];
      });
    }
    const binomes = new Set(personnes.slice(salles.length).map(w => w.room));
    return personnes.map(({room,role},i) => {
      // Chacun garde son côté de la salle, y compris au demi-tour.
      const min = i >= salles.length ? room.w-14 : 8;
      const max = i < salles.length && binomes.has(room) ? 14 : room.w-8;
      return { room, role, min, max, x: min+(max-min)*((i*0.61+0.25)%1),
        dir: i%2 ? -1 : 1, pause: 0, distance: 0, vitesse: 6+(i*7)%4 };
    });
  }

  function avancer(w, dt) {
    if (!dt) return 0;
    if (w.pause > 0) {
      w.pause -= dt;
      if (w.pause <= 0) w.dir *= -1;
      return w.pause > 0.25 ? 5 : 0;
    }
    const cible = w.dir > 0 ? w.max : w.min;
    const pas = Math.min(Math.abs(cible-w.x),dt*w.vitesse);
    w.x += w.dir*pas;
    w.distance += pas;
    if (w.x === cible) w.pause = 1.4+(w.vitesse-6)*0.35;
    return 1 + Math.floor(w.distance/1.5)%4;
  }

  function peindre(c, personnes, ox, oy, dt) {
    for (const w of personnes) {
      const pose = avancer(w,dt);
      const geste = pose === 5 ? Math.floor(w.pause*3)%2 : 0;
      const image = sprite(w.role,pose,geste);
      c.save();
      c.translate(ox+w.room.x+Math.round(w.x*2)/2, oy+w.room.y+w.room.h-2);
      c.scale(w.dir,1);
      c.fillStyle = 'rgba(0,5,16,.75)';
      c.fillRect(-6,-1,12,2);
      c.drawImage(image,-8,-19);
      c.restore();
    }
  }
  DS.equipage = { repartir, avancer, peindre };
})(window.DS);
