/* Last Signal — le vaisseau ARCHE-09 : ponts en coupe et escorte. */
'use strict';
(function (DS) {
  const RW = 44, RH = 30;
  DS.SHIP_ROOM = { w: RW, h: RH };
  function rng(seed) {
    let x = (seed * 2654435761) >>> 0 || 1;
    return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  }
  const bay = (x, y) => DS.forgeBayer(x, y);
  // ------------------------------------------------------------------ salles
  const ROOMS = {
    solar:      { light: '#ffd36a', dark: '#2e1d08', kind: 'core',    glow: 'glowY' },
    drone:      { light: '#ffa44a', dark: '#2a1408', kind: 'drone',   glow: 'glowO' },
    ice:        { light: '#6fd8ff', dark: '#081c33', kind: 'crystal', glow: 'glowC' },
    oxygen:     { light: '#5ab4ff', dark: '#081838', kind: 'tank',    glow: 'glowC' },
    greenhouse: { light: '#86e862', dark: '#0b240e', kind: 'plants',  glow: 'glowP' },
    battery:    { light: '#ffe45a', dark: '#262008', kind: 'cells',   glow: 'glowY' },
    lab:        { light: '#7ae6ff', dark: '#081d2e', kind: 'lab',     glow: 'glowC' },
    extractor:  { light: '#ff9450', dark: '#2e1208', kind: 'press',   glow: 'glowO' },
    foundry:    { light: '#ff7438', dark: '#2e0c08', kind: 'furnace', glow: 'glowO' },
    cryo:       { light: '#8af4ff', dark: '#08262c', kind: 'pods',    glow: 'glowC' },
    nanites:    { light: '#cf8cff', dark: '#1a0930', kind: 'swarm',   glow: 'glowP' },
    array:      { light: '#64b8ff', dark: '#081430', kind: 'screens', glow: 'glowC' },
    fusion:     { light: '#fff2b8', dark: '#2c2412', kind: 'ring',    glow: 'glowY' },
    harvester:  { light: '#ffb848', dark: '#2c1a08', kind: 'claw',    glow: 'glowO' },
    biodome:    { light: '#a6f070', dark: '#0e260c', kind: 'tree',    glow: 'glowG' },
    quantum:    { light: '#d896ff', dark: '#1c0a34', kind: 'cube',    glow: 'glowP' },
    plasma:     { light: '#ff7ad8', dark: '#2e0a26', kind: 'column',  glow: 'glowP' },
    empty:      { light: '#2c3446', dark: '#06080d', kind: 'empty',   glow: 'glowR' }
  };
  DS.ROOMS = ROOMS;
  for (const id in ROOMS) DS.makeRamp('room-' + id, ROOMS[id].dark, ROOMS[id].light, 7, { amb: 0.4 });
  DS.makeRamp('solar', '#08142e', '#5aa8ff', 6, { amb: 0.3, shiny: 30 });
  DS.makeRamp('solarGold', '#2a1606', '#ffd36a', 6, { amb: 0.3, shiny: 30 });
  DS.makeRamp('organic', '#0a2410', '#b8ff7a', 7, { amb: 0.28, shiny: 34 });
  DS.makeRamp('hullB', '#0c1220', '#6a86a8', 8, { amb: 0.22, shiny: 16 });
  // Finitions propres à l'ARCHE-09 : acier bleuté, nervures, cuivre et verre.
  DS.makeRamp('shipRib', '#101827', '#8297b5', 8, { amb: 0.23, shiny: 19 });
  DS.makeRamp('shipShadow', '#060d19', '#34435c', 6, { amb: 0.25 });
  DS.makeRamp('shipCopper', '#38190c', '#ffb55b', 8, { amb: 0.24, shiny: 19 });
  DS.makeRamp('shipGlass', '#081d32', '#a7eaff', 8, { amb: 0.28, shiny: 36 });

  // Indicateurs de spécialisation : quatre paliers lisibles sans changer
  // l'intérieur fonctionnel ni la taille de la salle.
  function detailsProgressionSalle(F, x, y, w, h, id, niveau) {
    if (id === 'empty') {
      F.rect(x + 9, y + 9, w - 18, 10, 'shipShadow', { bevel: 1 });
      for (let k = 0; k < 4; k++) F.line(x + 12 + k * 6, y + 12, x + 15 + k * 6, y + 16, 'shipRib', { tone: 0.3 });
      F.px(x + w - 7, y + 5, 'glowR', 0.35);
      return;
    }
    const R = ROOMS[id] || ROOMS.empty;
    const palier = Math.max(1, Math.min(4, niveau || 1));
    // Les petits indicateurs s'allument aux niveaux 1, 5, 15 et 30 du module.
    F.rect(x + 5, y + h - 9, w - 10, 3, 'shipShadow', { bevel: 0 });
    for (let i = 0; i < 4; i++) {
      F.rect(x + 7 + i * 8, y + h - 8, 5, 1,
        i < palier ? R.glow : 'hullB', { bevel: 0 });
    }
    if (palier >= 2) {
      // Premier renforcement : distribution d'énergie latérale.
      F.rect(x + 2, y + 6, 2, 14, 'shipRib', { bevel: 0, tone: 0.58 });
      F.px(x + 2, y + 7, R.glow, 0.9);
      F.px(x + 2, y + 18, R.glow, 0.65);
    }
    if (palier >= 3) {
      // Deuxième renforcement : pupitre de contrôle indépendant.
      F.rect(x + w - 10, y + 8, 7, 5, 'shipShadow', { bevel: 1 });
      F.rect(x + w - 9, y + 9, 5, 2, R.glow, { bevel: 0 });
      F.px(x + w - 8, y + 11, 'white', 0.82);
    }
    if (palier >= 4) {
      // Salle de pointe : alimentation double et signature lumineuse de couleur.
      F.line(x + 8, y + 3, x + w - 9, y + 3, 'shipRib', { tone: 0.84 });
      for (let i = 0; i < 3; i++) F.px(x + 11 + i * 10, y + 3, R.glow, 1);
      F.px(x + w - 4, y + 18, 'white', 0.9);
    }
  }

  function drawRoom(F, x, y, w, h, id, seed, niveau) {
    const R = ROOMS[id] || ROOMS.empty;
    const r = rng(seed || 1);
    const mat = 'room-' + id;
    const z0 = ++F.zc;
    const lamp = id === 'empty' ? 0 : 1;
    const part = F.parts++;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = j / h, cone = Math.max(0, 1 - Math.abs(i - w / 2) / (w * 0.5)) * (1 - v);
      let t = 0.62 - 0.5 * v + 0.28 * cone * lamp + (bay(x + i, y + j) - 0.5) * 0.16;
      if (i % 11 === 10) t -= 0.12;
      if (j === Math.round(h * 0.42)) t -= 0.1;
      F.set(x + i, y + j, mat, 0, 0, 1, { z: z0, part, tone: Math.max(0, Math.min(1, t)), shift: 0 });
    }
    const fy = y + h - 4;
    F.rect(x, fy, w, 4, 'dark', { bevel: 1 });
    for (let i = 2; i < w; i += 4) F.px(x + i, fy + 2, 'dark', 0.1);
    if (lamp) F.rect(x + 7, y, w - 14, 2, R.kind === 'plants' ? 'glowP' : R.glow, { bevel: 0 });
    const cx = x + (w >> 1);
    const crystal = DS.crystal;
    switch (R.kind) {
      case 'core':
        F.cylH(x, y + 11, w, 4, 'steel');
        F.rect(cx - 13, y + 5, 4, 16, 'steel', { bevel: 1 }); F.rect(cx + 9, y + 5, 4, 16, 'steel', { bevel: 1 });
        F.ellipse(cx, y + 13, 8.5, 8.5, 'glowY');
        F.cylV(cx - 10, fy - 4, 20, 4, 'steel');
        break;
      case 'drone':
        F.iso(x + 8, fy - 10, 5, 5, 'wood'); F.iso(x + 18, fy - 10, 5, 5, 'wood'); F.iso(x + 13, fy - 18, 5, 5, 'wood');
        for (const [dx, dy, s] of [[30, 8, 1], [37, 17, 0.8]]) {
          F.line(x + dx - 7 * s, y + dy - 3, x + dx + 7 * s, y + dy - 3, 'steel');
          F.line(x + dx - 9 * s, y + dy - 4, x + dx - 5 * s, y + dy - 4, 'white', { tone: 0.8 });
          F.line(x + dx + 5 * s, y + dy - 4, x + dx + 9 * s, y + dy - 4, 'white', { tone: 0.8 });
          F.ellipse(x + dx, y + dy, 5 * s, 3 * s, 'steel');
          F.px(x + dx + 1, y + dy, 'glowO', 1);
        }
        break;
      case 'crystal':
        F.cylV(cx - 2, y + 2, 4, 9, 'steel');
        F.poly([[cx - 4, y + 11], [cx + 4, y + 11], [cx, y + 17]], 'steel', { bevel: 1 });
        crystal(F, x + 7, fy, 7, 13, -2); crystal(F, x + 15, fy, 5, 8, 1);
        crystal(F, x + 31, fy, 8, 15, 2); crystal(F, x + 38, fy, 5, 8, 1);
        break;
      case 'tank':
        F.cylH(x + 1, y + 3, w - 2, 3, 'steel');
        for (let k = 0; k < 3; k++) {
          const tx = x + 4 + k * 13;
          F.ellipse(tx + 5, y + 9, 5, 2.6, 'ice');
          F.cylV(tx, y + 9, 10, fy - y - 9, 'ice');
          F.cylV(tx, y + 15, 10, 2, 'white');
          F.px(tx + 5, y + 20, 'glowG', 1);
        }
        break;
      case 'plants':
        F.rect(x + 2, y + 15, w - 4, 2, 'wood', { bevel: 0 });
        for (let k = 0; k < 6; k++) {
          F.ellipse(x + 6 + k * 6.5, y + 11, 3.3, 3.6, 'leaf');
          F.ellipse(x + 6 + k * 6.5, fy - 4, 3.5, 4, 'leaf');
          if (r() < 0.6) F.px(x + 7 + k * 6.5, y + 10, r() < 0.5 ? 'red' : 'gold', 0.8);
          if (r() < 0.6) F.px(x + 5 + k * 6.5, fy - 5, r() < 0.5 ? 'red' : 'gold', 0.8);
        }
        break;
      case 'cells':
        for (let k = 0; k < 4; k++) {
          const bx = x + 4 + k * 9;
          F.cylV(bx, y + 5, 8, fy - y - 5, 'steel');
          F.rect(bx + 3, y + 8, 2, fy - y - 11, 'dark', { bevel: 0 });
          const lv = 5 + (r() * (fy - y - 15) | 0);
          F.rect(bx + 3, fy - 3 - lv, 2, lv, 'glowY', { bevel: 0 });
        }
        break;
      case 'lab':
        F.rect(x + 3, fy - 9, w - 6, 3, 'steel', { bevel: 1 });
        F.rect(x + 5, fy - 6, 2, 6, 'dark', { bevel: 0 }); F.rect(x + w - 7, fy - 6, 2, 6, 'dark', { bevel: 0 });
        for (const mx of [5, 23]) {
          F.rect(x + mx, y + 4, 15, 11, 'dark', { bevel: 1 });
          F.rect(x + mx + 1, y + 5, 13, 9, 'glowC', { bevel: 0 });
          for (let l = 0; l < 3; l++) F.line(x + mx + 3, y + 7 + l * 2, x + mx + 3 + 4 + (r() * 6 | 0), y + 7 + l * 2, 'glowC', { tone: 0.35 });
          F.rect(x + mx + 6, y + 15, 3, 3, 'dark', { bevel: 0 });
        }
        F.ellipse(x + w - 9, fy - 12, 2.2, 2.2, 'pink'); F.rect(x + w - 10, fy - 16, 2, 3, 'glass', { bevel: 0 });
        break;
      case 'press':
        F.rect(cx - 13, y + 2, 26, 5, 'steel', { bevel: 1 });
        F.cylV(cx - 13, y + 7, 3, fy - y - 7, 'steel'); F.cylV(cx + 10, y + 7, 3, fy - y - 7, 'steel');
        F.cylV(cx - 3, y + 7, 6, 9, 'steel');
        F.rect(cx - 6, y + 16, 12, 3, 'hull', { bevel: 1 });
        F.rect(cx - 8, fy - 6, 16, 6, 'hull', { bevel: 1 });
        F.rect(cx - 5, fy - 8, 10, 2, 'glowO', { bevel: 0 });
        F.px(cx + 7, fy - 10, 'glowY', 1); F.px(cx - 8, fy - 11, 'glowY', 1); F.px(cx + 9, fy - 13, 'glowO', 1);
        break;
      case 'furnace':
        F.cylV(x + 11, y, 6, 6, 'steel');
        F.rect(x + 4, y + 5, 21, fy - y - 5, 'brass', { bevel: 2 });
        F.rect(x + 8, y + 11, 13, 9, 'glowO', { bevel: 0 });
        F.ellipse(x + 14.5, y + 16, 4, 3, 'glowY');
        F.ellipse(x + 34, fy - 5, 6, 5, 'steel');
        F.ellipse(x + 34, fy - 9, 4.6, 1.6, 'glowO');
        break;
      case 'pods':
        for (let k = 0; k < 3; k++) {
          const px0 = x + 3 + k * 13.5, my = y + 3 + (fy - y - 3) / 2;
          F.shape(px0, y + 3, px0 + 11, fy, (a, b) => Math.hypot((a - px0 - 5.5) / 5.5, Math.max(0, Math.abs(b - my) - 7) / 5) <= 1, 'steel', { bevel: 1.5 });
          F.shape(px0 + 2, y + 5, px0 + 9, fy - 2, (a, b) => Math.hypot((a - px0 - 5.5) / 3.6, Math.max(0, Math.abs(b - my) - 7) / 3.6) <= 1, 'glass', { round: 2 });
          F.ellipse(px0 + 5.5, y + 10, 1.6, 1.6, 'skin');
          F.rect(Math.round(px0 + 4), y + 12, 3, 8, 'teal', { bevel: 0 });
        }
        break;
      case 'swarm':
        F.cylV(cx - 5, fy - 4, 10, 4, 'steel');
        F.ellipse(cx, y + 14, 6, 6, 'violet');
        for (let k = 0; k < 34; k++) F.px(x + 2 + r() * (w - 4), y + 3 + r() * (h - 9), r() < 0.25 ? 'white' : 'glowP', r() < 0.5 ? 1 : 0.7);
        break;
      case 'screens':
        for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) {
          const sx = x + 2 + k * 14, sy = y + 3 + j * 9;
          F.rect(sx, sy, 13, 8, 'dark', { bevel: 1 });
          F.rect(sx + 1, sy + 1, 11, 6, (j + k) % 2 ? 'glowC' : 'glowT', { bevel: 0 });
          F.line(sx + 2, sy + 4, sx + 2 + (r() * 8 | 0), sy + 4 - (r() * 2 | 0), 'white', { tone: 0.9 });
        }
        F.rect(x + 4, fy - 4, w - 8, 4, 'steel', { bevel: 1 });
        break;
      case 'ring':
        F.rect(cx - 2, y + 22, 4, fy - y - 22, 'steel', { bevel: 0 });
        F.shape(cx - 12, y + 3, cx + 12, y + 25, (a, b) => { const d = Math.hypot(a - cx, (b - (y + 14)) * 1.05); return d >= 7 && d <= 11.5; }, 'steel', { round: 2 });
        F.ellipse(cx, y + 14, 6, 6, 'glowY');
        break;
      case 'claw':
        F.rect(x + 2, y + 2, w - 4, 3, 'steel', { bevel: 1 });
        F.cylV(cx - 1, y + 5, 3, 8, 'steel');
        F.poly([[cx - 6, y + 13], [cx + 6, y + 13], [cx + 4, y + 21], [cx + 2, y + 15], [cx - 2, y + 15], [cx - 4, y + 21]], 'steel', { bevel: 1 });
        F.shape(cx - 6, y + 14, cx + 6, y + 24, (a, b) => Math.hypot(a - cx, b - (y + 19)) <= 4.6 + Math.sin(a * 2) * 0.6, 'rock', { round: 3 });
        F.rect(x + 2, fy - 4, w - 4, 4, 'hull', { bevel: 1 });
        for (let i = 4; i < w - 4; i += 5) F.px(x + i, fy - 3, 'gold', 0.7);
        break;
      case 'tree':
        F.shape(x + 2, fy - 22, x + w - 2, fy, (a, b) => { const d = Math.hypot(a - cx, (b - fy) * 1.25); return d >= 18 && d <= 19.6 && b <= fy; }, 'glass', { round: 1 });
        F.rect(cx - 1, fy - 13, 3, 13, 'wood', { bevel: 1 });
        F.ellipse(cx - 6, fy - 13, 5, 4, 'leaf'); F.ellipse(cx + 6, fy - 13, 5, 4, 'leaf'); F.ellipse(cx, fy - 17, 8, 5.5, 'leaf');
        F.rect(x + 2, fy - 2, w - 4, 2, 'leaf', { bevel: 0 });
        break;
      case 'cube':
        F.rect(cx - 7, y + 2, 14, 3, 'steel', { bevel: 1 }); F.rect(cx - 7, fy - 3, 14, 3, 'steel', { bevel: 1 });
        F.line(cx, y + 5, cx, y + 7, 'glowP', { tone: 0.8 }); F.line(cx, fy - 6, cx, fy - 4, 'glowP', { tone: 0.8 });
        F.iso(cx, y + 7, 7, 7, 'violet');
        break;
      case 'column':
        F.cylV(cx - 6, y + 2, 12, 4, 'steel'); F.cylV(cx - 6, fy - 4, 12, 4, 'steel');
        F.rect(cx - 3, y + 6, 6, fy - y - 10, 'glowP', { bevel: 1 });
        F.line(cx, y + 6, cx, fy - 5, 'white', { tone: 1 });
        break;
      default:
        for (let k = 0; k < 4; k++) F.px(x + 4 + r() * (w - 8), fy - 1 - r() * 2, 'hull', 0.5);
        F.cylH(x, y + 6, 12, 3, 'hull'); F.line(x + 12, y + 7, x + 15, y + 10, 'hull');
        F.line(x + 26, y + h - 9, x + 33, y + h - 13, 'hull'); F.line(x + 33, y + h - 13, x + 36, y + h - 9, 'hull');
    }
    // Moulures des compartiments ; la surface habitable reste inchangée.
    F.rect(x, y + 1, 2, h - 5, 'shipShadow', { bevel: 0 });
    F.rect(x + w - 2, y + 1, 2, h - 5, 'shipRib', { bevel: 0, tone: 0.48 });
    F.line(x + 3, y + h - 5, x + w - 4, y + h - 5, 'shipRib', { tone: 0.42 });
    for (let i = 5; i < w - 4; i += 7) {
      F.px(x + i, y + h - 3, 'steel', 0.42);
      F.px(x + i + 1, y + h - 3, 'dark', 0.12);
    }
    if (lamp) {
      // Rampe lumineuse, boîtiers de sécurité et câble de ventilation.
      F.rect(x + 5, y + 2, 7, 2, 'shipRib', { bevel: 0, tone: 0.8 });
      F.px(x + 6, y + 2, R.glow, 0.94);
      F.px(x + 10, y + 2, 'white', 0.85);
      F.rect(x + w - 6, y + 3, 3, 5, 'shipShadow', { bevel: 0 });
      F.px(x + w - 5, y + 4, R.glow, 0.95);
      F.px(x + w - 5, y + 6, 'glowC', 0.5);
    }
    detailsProgressionSalle(F, x, y, w, h, id, niveau);
  }
  DS.drawRoom = drawRoom;
  DS.roomURL = (function () {
    const cache = {};
    return function (roomId) {
      if (cache[roomId]) return cache[roomId];
      if (typeof document === 'undefined') return '';
      const F = new DS.Forge(RW + 4, RH + 4);
      F.rect(0, 0, RW + 4, RH + 4, 'hull', { bevel: 2 });
      drawRoom(F, 2, 2, RW, RH, roomId, 7);
      return (cache[roomId] = F.render().toDataURL());
    };
  })();

  // ------------------------------------------------------------------ description du vaisseau selon l'état
  DS.shipSpec = function (s) {
    const L = id => s.mods[id] || 0;
    const modules = DS.MODULES.filter(m => L(m.id) > 0);
    const rooms = modules.map(m => m.room);
    const roomTiers = modules.map(m => 1 + Number(L(m.id) >= 5) +
      Number(L(m.id) >= 15) + Number(L(m.id) >= 30));
    const stage = s.specimen.found ? DS.SPEC_STAGES.filter(st => s.specimen.level >= st.lvl).length - 1 : -1;
    return {
      rooms, roomTiers, cocoon: stage,
      // Seule l'escorte visible est limitée, la production reste celle du moteur.
      drones: L('drone') ? Math.min(3, 1 + Math.floor(L('drone')/6)) : 0
    };
  };
  DS.shipKey = spec => JSON.stringify(spec);

  DS.buildShip = function (spec) {
    const nef = DS.coque.plan(spec);
    const canvasHD = DS.coque.peindre(nef);
    const canvas = document.createElement('canvas');
    canvas.width = nef.W;
    canvas.height = nef.H;
    canvas.getContext('2d').drawImage(canvasHD,0,0,nef.W,nef.H);
    const lights = nef.rooms.filter(r => r.id !== 'empty').map(r => ({
      x: r.x+r.w-4, y: r.y+3, c: ROOMS[r.id].light, p: r.x*0.19+r.y
    }));
    return Object.assign(nef, { canvas, canvasHD, lights, flick: [],
      fx: { drones: spec.drones, cocoon: spec.cocoon } });
  };

  function propulsion(c, nef, ox, oy, t, puissance) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const e of nef.engines) {
      const x = ox+e.x, y = oy+e.y;
      const longueur = Math.round((31+Math.sin(t*12+e.y)*2)*(0.6+0.4*puissance));
      const jet = c.createLinearGradient(x-longueur,0,x,0);
      jet.addColorStop(0,'#0060da00');
      jet.addColorStop(0.65,'#00cbff80');
      jet.addColorStop(1,'#a5ffffee');
      c.fillStyle = jet;
      for (let i=0; i<longueur; i++) {
        const h = Math.round(e.h*0.47*(1-i/longueur)**0.7);
        c.fillRect(x-i,y-h,1,2*h+1);
      }
    }
    c.restore();
  }

  // Coques d'escorte, carénage ivoire, réacteurs et optique de guidage.
  const drone = [
    '...#####...........',
    '..#wwwss##.........',
    '...#soosss#####....',
    '.####nnn#wwwwss##..',
    'tcc#sss#wsoos#tc##.',
    'tcc#nnn#snnnn#tc###',
    '.####ssn####ss###..',
    '...#sssn######.....',
    '..#wwsn##..........',
    '...####............'
  ];
  let eclaireur;
  function escorte(c, nef, ox, oy, t) {
    if (!nef.fx.drones) return;
    if (!eclaireur) {
      const palette = { '#':'#060b18', w:'#ffe7c0', s:'#92909b', o:'#ed722a',
        n:'#344258', t:'#dcffff', c:'#00efff' };
      eclaireur = document.createElement('canvas');
      eclaireur.width = drone[0].length;
      eclaireur.height = drone.length;
      const ctx = eclaireur.getContext('2d');
      drone.forEach((ligne,y) => [...ligne].forEach((p,x) => {
        if (p === '.') return;
        ctx.fillStyle = palette[p];
        ctx.fillRect(x,y,1,1);
      }));
    }
    // Trois trajectoires courtes à l'écart de la coupe et des tuyères.
    const positions = [[0.73,0.19],[0.61,0.11],[0.30,0.94]];
    for (let i=0; i<nef.fx.drones; i++) {
      const [u,v] = positions[i];
      const x = Math.round(ox+nef.W*u+Math.sin(t*0.65+i)*14);
      const y = Math.round(oy+nef.H*v+Math.cos(t*1.35+i)*4);
      c.drawImage(eclaireur,x,y);
    }
  }

  function capsule(c, nef, ox, oy, t) {
    const stade = nef.fx.cocoon;
    if (stade < 0) return;
    const x = ox + nef.bx + Math.round(nef.bodyW*0.62);
    const y = oy + Math.round(nef.H*0.84);
    const r = 11 + Math.min(stade,4);
    c.save();
    c.translate(x,y);
    c.fillStyle = '#0a101d'; c.fillRect(-r,-r,r*2,r);
    c.fillStyle = '#707580'; c.fillRect(-r+1,-r+1,2*r-2,3);
    for (const [rayon,couleur] of [[r+2,'#090d19'],[r,'#7b8998'],[r-2,'#0a2838']]) {
      c.beginPath(); c.arc(0,0,rayon,0,Math.PI*2);
      c.fillStyle = couleur; c.fill();
    }
    c.clip();
    const lueur = c.createRadialGradient(0,2,1,0,2,r);
    lueur.addColorStop(0,'#5de9b8');
    lueur.addColorStop(1,'#043444');
    c.fillStyle = lueur; c.fillRect(-r,-r,2*r,2*r);
    c.drawImage(DS.imageSpecimen(stade,t),-r,-r+Math.round(Math.sin(t*1.5)),2*r,2*r);
    c.fillStyle = '#c9fff880'; c.fillRect(-r+5,-6,2,6); c.fillRect(-r+7,-7,3,1);
    c.restore();
  }

  DS.drawShipFX = function (ctx, sh, ox, oy, t, s, still, front) {
    const temps = still ? 0 : t;
    if (!front) {
      propulsion(ctx,sh,ox,oy,temps,Math.min(1,s._c?.ratio.energy ?? 1));
      return;
    }
    capsule(ctx,sh,ox,oy,temps);
    escorte(ctx,sh,ox,oy,temps);
  };
})(window.DS = window.DS || {});
