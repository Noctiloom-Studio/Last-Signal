/* Coque en coupe. Les trois formats utilisent la même silhouette et le même
   encadrement de soute. Les baies fermées sont recouvertes par le blindage. */
'use strict';
(function (DS) {
  function texture(nom) {
    if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
    const image = new Image();
    image.decoding = 'async';
    image.src = new URL('../assets/arche/' + nom, document.currentScript.src).href;
    return image;
  }
  const coque = texture('coque.webp?nef=2');
  const blindage = texture('blindage.webp');
  const charge = image => !!(image?.complete && image.naturalWidth);

  function plan(spec) {
    const n = spec.rooms.length;
    const cols = n <= 8 ? 4 : n <= 10 ? 5 : 6;
    const rangs = n <= 10 ? 2 : 3;
    const {w,h} = DS.SHIP_ROOM;
    const pasX = w+2, pasY = h+2;
    const bodyW = cols*pasX, bodyH = rangs*pasY;
    // Le centre peut gagner deux colonnes et un pont. La proue et la poupe
    // conservent leurs détails et grandissent ensemble à chaque changement.
    const bx = [92, 102, 132][cols-4];
    const by = [55, 59, 78][cols-4];
    const W = bx + bodyW + Math.round(bx*1.58);
    const H = by + bodyH + Math.round(by*0.75);
    const rooms = Array.from({length: cols*rangs}, (_,i) => ({
      x: bx + (i%cols)*pasX+1, y: by + Math.floor(i/cols)*pasY+1,
      w, h, id: spec.rooms[i] || 'empty', tier: spec.roomTiers?.[i] || 0
    }));
    const engines = [0.105, 0.53, 0.95].map(k => ({
      x: Math.round(bx*0.17), y: by + Math.round(bodyH*k), h: Math.round(bodyH*0.21)
    }));
    return {bx, by, bodyW, bodyH, W, H, rooms, engines, cols};
  }

  function enveloppe(c, nef) {
    const {W,H,bx,by,bodyW,bodyH} = nef;
    if (!charge(coque)) {
      // Silhouette de secours pendant le chargement ou hors connexion.
      c.fillStyle = '#273348';
      c.beginPath();
      c.moveTo(6,by-9); c.lineTo(bx*0.45,14); c.lineTo(bx+bodyW,by-11);
      c.lineTo(W-6,by+bodyH*0.43); c.lineTo(bx+bodyW,by+bodyH+10);
      c.lineTo(bx*0.5,H-12); c.lineTo(6,by+bodyH+8);
      c.closePath(); c.fill();
      return;
    }
    // Découpes sur les bords intérieurs du cadre, dans la grille d'origine.
    const sx = [0,470,1430,2172], sy = [0,251,536,724];
    const dx = [0,bx,bx+bodyW,W], dy = [0,by,by+bodyH,H];
    const k = coque.naturalWidth/2172;
    for (let j=0; j<3; j++) for (let i=0; i<3; i++) {
      c.drawImage(coque, sx[i]*k, sy[j]*k, (sx[i+1]-sx[i])*k, (sy[j+1]-sy[j])*k,
        dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j]);
    }
  }

  function panneaux(c, nef) {
    const {rooms,cols,bodyW} = nef;
    for (let i=0; i<rooms.length; i+=cols) {
      const debut = rooms.slice(i,i+cols).find(r => r.id === 'empty');
      if (!debut) continue;
      const x = debut.x-1, y = debut.y-1, w = nef.bx+bodyW-x, h = debut.h+2;
      if (!charge(blindage)) {
        c.fillStyle = '#37445a'; c.fillRect(x,y,w,h-1);
        continue;
      }
      const k = blindage.naturalWidth/2172;
      if (w === bodyW && (i === 0 || rooms[0].id !== 'empty')) {
        c.drawImage(blindage,0,0,2172*k,365*k,x,y,w,h);
      } else {
        const largeur = Math.round(2172*w/bodyW);
        c.drawImage(blindage,(2172-largeur)*k,368*k,largeur*k,356*k,x,y,w,h);
      }
    }
  }

  function peindre(nef) {
    const cv = document.createElement('canvas');
    cv.width = nef.W*2;
    cv.height = nef.H*2;
    const c = cv.getContext('2d');
    c.save();
    c.scale(2,2);
    c.imageSmoothingQuality = 'high';
    enveloppe(c,nef);
    panneaux(c,nef);
    for (const rm of nef.rooms) {
      if (rm.id === 'empty') continue;
      const {x,y,w,h} = rm;
      c.fillStyle = '#090f1a'; c.fillRect(x-1,y-1,w+2,h+2);
      c.fillStyle = '#354355'; c.fillRect(x,y,w,h);
      c.fillStyle = '#101826'; c.fillRect(x+1,y+1,w-2,h-2);
      if (!DS.arche?.sallesPretes) {
        const f = new DS.Forge(w,h);
        DS.drawRoom(f,0,0,w,h,rm.id,7,rm.tier);
        c.drawImage(f.render(),x,y,w,h);
      }
      c.fillStyle = '#62718a'; c.fillRect(x+1,y+h-3,w-2,1);
      c.fillStyle = DS.ROOMS[rm.id].light;
      for (let i=0; i<rm.tier; i++) c.fillRect(x+3+i*4,y+h-2,3,1);
    }
    c.restore();
    DS.arche?.peindreSalles(cv,nef.rooms,2);
    return cv;
  }
  // L'activité des postes reste derrière les astronautes et à l'intérieur des baies.
  function animerSalles(c, salles, ox, oy, t) {
    if (!t) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const salle of salles) {
      if (salle.id === 'empty') continue;
      const x = ox+salle.x, y = oy+salle.y;
      const phase = t*1.6 + salle.x*0.3 + salle.y;
      c.fillStyle = DS.ROOMS[salle.id].light;
      c.globalAlpha = 0.06 + 0.045*Math.sin(phase);
      c.fillRect(x+3,y+2,38,3);
      c.globalAlpha = 0.66;
      switch (salle.id) {
        case 'cryo': case 'oxygen': case 'lab':
          for (let i=0; i<3; i++) {
            const bulle = Math.floor((phase*4+i*8)%15);
            c.fillRect(x+10+11*i,y+21-bulle,1,2);
          }
          break;
        case 'solar': case 'foundry': case 'fusion':
          c.globalAlpha = 0.14 + 0.12*Math.sin(phase*3);
          c.fillRect(x+19,y+6,6,14);
          c.fillRect(x+21,y+8,2,10);
          break;
        case 'array': case 'quantum': case 'nanites':
          c.globalAlpha = 0.32;
          c.fillRect(x+8,y+5+Math.floor((phase*4)%16),28,1);
          break;
      }
    }
    c.restore();
  }

  DS.coque = {
    plan, peindre, animerSalles,
    get prete() { return charge(coque); },
    get panneauxPrets() { return charge(blindage); }
  };
})(window.DS);
