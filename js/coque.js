/* Habillage modulaire de l’ARCHE-09. Toutes les mesures sont en pixels logiques.
   Les extrémités ont une taille fixe. Seuls les rails s’allongent avec les salles. */
'use strict';
(function (DS) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return;
  const sprite = new Image();
  sprite.decoding = 'async';
  sprite.src = new URL('../assets/arche/coque.webp', document.currentScript.src).href;

  function peindre(surface, echelle, spec, bx, by, largeur, salles) {
    if (!surface) return;
    const c = surface.getContext('2d');
    const nez = bx + largeur;
    c.save();
    c.scale(echelle, echelle);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    const bloc = (x, y, w, h, teinte) => { c.fillStyle = teinte; c.fillRect(x, y, w, h); };
    // La planche est encodée en WebP à partir d'une grille de 2172 × 724.
    const k = sprite.naturalWidth / 2172;
    const morceau = (x, y, w, h, dx, dy, dw, dh) =>
      c.drawImage(sprite, x*k, y*k, w*k, h*k, dx, dy, dw, dh);

    c.clearRect(0, 0, bx, surface.height/echelle);
    c.clearRect(bx, by-3, largeur, 15);
    c.clearRect(bx, by+81, largeur, 23);
    // Moteurs et verrière. La foreuse, la perche et les pinces se trouvent devant le nez.
    morceau(0, 0, 449, 647, 0, by-54, bx, 162);
    c.globalCompositeOperation = 'destination-over';
    morceau(1548, 0, 624, 620, nez, by-54, 138, 155);
    c.globalCompositeOperation = 'source-over';
    // Pont, vitres et quille. Conserver la largeur de la passerelle sur les longues coques.
    const pont = Math.min(largeur, 216);
    if (largeur > pont) {
      morceau(526, 0, 386, 330, bx, by-55, largeur-pont, 67);
    }
    morceau(449, 0, 1099, 330, nez-pont, by-55, pont, 67);
    morceau(449, 470, 1099, 135, bx, by+81, largeur, 27);
    // Deux longerons verticaux, raccords de cuivre et voyants de sas.
    for (const x of [bx-3, nez-3]) {
      bloc(x, by+6, 6, 81, '#101725');
      bloc(x+1, by+9, 4, 75, '#61718a');
      bloc(x+2, by+10, 2, 73, '#253144');
      for (const y of [by+10, by+42, by+76]) {
        bloc(x, y, 6, 6, '#121d30');
        bloc(x+1, y+1, 4, 2, '#d6dfeb');
        bloc(x+1, y+4, 4, 1, '#ffa333');
      }
    }
    if (spec.armor) {
      for (let x=bx+7; x<nez-24; x+=26) {
        for (const y of [by+7,by+81]) {
          bloc(x,y,23,4,'#101623'); bloc(x+1,y,21,2,'#ced4db'); bloc(x+3,y+2,12,1,'#da651f');
        }
      }
    }
    if (spec.plasma) for (const y of [by+8,by+83]) bloc(bx+4,y,largeur-8,1,'#f156cc');
    if (spec.ring) {
      c.beginPath();
      c.ellipse(bx-14,by+46,8,59,0,0,Math.PI*2);
      c.lineWidth=5; c.strokeStyle='#12172b'; c.stroke();
      c.lineWidth=3; c.strokeStyle='#689abb'; c.stroke();
      c.lineWidth=1; c.strokeStyle='#8cffff'; c.stroke();
    }
    for (let i=0; i<spec.batteries; i++) {
      const x=bx-40+(i>>1)*16, y=by+(i%2 ? 72 : 14);
      bloc(x,y,14,7,'#1a2331');
      for (let n=0;n<3;n++) bloc(x+2+n*4,y+2,2,3,'#ffde57');
    }
    for (let i=0;i<spec.jumps;i++) {
      bloc(nez+12+i*4,by+51,2,4,i<spec.emissions*6 ? '#ffc057' : '#f5ffff');
    }
    // Volets étanches des emplacements libres. Les modules construits et les
    // voyants de niveau conservent leurs coordonnées, y compris au dernier palier.
    for (const rm of salles) {
      if (rm.id !== 'empty') continue;
      const x=rm.x, y=rm.y;
      bloc(x,y,44,30,'#090f1e');
      bloc(x+1,y+1,42,27,'#364661');
      for (let i=0;i<6;i++) {
        bloc(x+2,y+2+4*i,40,4,'#1d2b42');
        bloc(x+2,y+2+4*i,40,1,'#425067');
        bloc(x+3,y+5+4*i,38,1,'#101728');
      }
      for (const a of [x+3,x+37]) {
        bloc(a,y+2,4,25,'#0e1626'); bloc(a,y+3,2,22,'#647791');
        bloc(a,y+8,4,8,'#24314a'); bloc(a,y+10,3,2,'#d67c37');
      }
      bloc(x+16,y+25,12,2,'#6a8faf');
    }
    // Au départ, écusson de la nef sur le capot des baies encore fermées.
    if (!spec.rooms.length) {
      const x=bx+largeur/2;
      for (const [w,h,color] of [[112,24,'#0b1120'],[108,22,'#98a6bb'],[106,20,'#253045'],[100,16,'#101726']]) {
        bloc(x-w/2,by+46-h/2,w,h,color);
      }
      for (const sign of [-1,1]) {
        for (let i=0;i<3;i++) bloc(x+sign*(37+i*5)-1,by+41,3,10-i*2,'#ff8b27');
      }
      c.fillStyle='#ffecc9'; c.textAlign='center'; c.font='bold 12px monospace';
      c.fillText('ARCHE-09',x,by+50);
    }
    c.restore();
  }

  DS.coque = { get prete() { return sprite.complete && sprite.naturalWidth > 0; }, peindre };
})(window.DS);
