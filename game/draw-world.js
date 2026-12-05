(function () {
  'use strict';
  const W = window.Wakekeeper = window.Wakekeeper || {};
  const TAU = Math.PI * 2;
  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
  const anchor = (s, id) => W.getAnchor(s, id);
  function arrow(c, x, y, a, size) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(size, 0); c.lineTo(-size * .6, -size * .6); c.lineTo(-size * .1, 0); c.lineTo(-size * .6, size * .6); c.closePath(); c.fill(); c.restore();
  }
  function band(c, a, b, color, time, preview, extraWidth, k) {
    k = k || 1; const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), angle = Math.atan2(dy, dx);
    c.save(); c.strokeStyle = color; c.lineCap = 'round'; c.globalAlpha = preview ? .24 : .16;
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineWidth = 76 + (extraWidth || 0); c.stroke();
    c.globalAlpha = preview ? .42 : .34; c.lineWidth = 33; c.stroke();
    c.globalAlpha = .6; c.lineWidth = 2.8 * k; c.setLineDash(preview ? [7, 12] : []); c.stroke(); c.setLineDash([]);
    c.fillStyle = color === '#ff77d6' ? '#ffd889' : '#eafff6';
    const count = Math.max(3, Math.floor(len / 80));
    for (let i = 0; i < count; i++) {
      const t = (i / count + time * .055) % 1;
      c.globalAlpha = preview ? .5 : .8;
      arrow(c, a.x + dx * t, a.y + dy * t, angle, 8 * k);
      if (!preview) {
        const offset = Math.sin(i * 4.2 + time) * 21;
        c.globalAlpha = .65; circle(c, a.x + dx * t - Math.sin(angle) * offset, a.y + dy * t + Math.cos(angle) * offset, 1.8 * k); c.fill();
      }
    }
    c.restore();
  }
  function body(c, world, family, time, scale, labelled) {
    scale = scale || 1;
    const r = world.radius || 48, k = typeof world.family === 'number' ? world.family : 0;
    const color = family.color || '#65e2cb', accent = family.accent || '#e4fff6';
    c.save(); c.translate(world.x, world.y);
    const halo = c.createRadialGradient(0, 0, r * .4, 0, 0, r * 1.8); halo.addColorStop(0, color + '38'); halo.addColorStop(1, color + '00');
    c.fillStyle = halo; circle(c, 0, 0, r * 1.8); c.fill();
    c.fillStyle = ['#123b50','#103e35','#3c2138','#202e55','#49371e','#38302b','#49221a','#2b2450','#294438','#35294b','#153f4c','#441e30'][k % 12]; c.strokeStyle = color; c.lineWidth = 2;
    if (k % 12 === 1) {
      c.beginPath(); for (let i = 0; i <= 100; i++) { const a = i / 100 * TAU, rr = r * (.87 + .1 * Math.sin(a * 7) + .055 * Math.sin(a * 13)); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill(); c.stroke();
      for (let i = 0; i < 13; i++) { const a = i * 2.399, rr = Math.sqrt(i / 14) * r * .8; c.strokeStyle = i % 2 ? color : accent; circle(c, Math.cos(a) * rr, Math.sin(a) * rr, 5 + i % 4); c.stroke(); }
    } else if (k % 12 === 3) {
      circle(c, 0, 0, r * .78); c.fill(); c.stroke(); c.save(); c.rotate(-.38); c.scale(1, .34); c.strokeStyle = accent; c.lineWidth = 8; circle(c, 0, 0, r * 1.35); c.stroke(); c.lineWidth = 2; circle(c, 0, 0, r * 1.57); c.stroke(); c.restore();
      c.strokeStyle = color; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, i * 12 - 12, r * .64, 7, 0, 0, Math.PI); c.stroke(); }
    } else if (k % 12 === 11) {
      c.strokeStyle = accent; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(Math.cos(a) * r * .35, Math.sin(a) * r * .35); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + .18) * r * .83, Math.sin(a + .18) * r * .83); c.stroke(); } c.strokeStyle = color; circle(c, 0, 0, r * .4); c.stroke();
    } else if (k % 12 === 7) {
      c.beginPath(); c.moveTo(0, -r * 1.2); c.lineTo(r * .35, 0); c.lineTo(0, r * 1.2); c.lineTo(-r * .35, 0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = accent; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, 0, r * (.55 + i * .13), r * (.18 + i * .05), -.4, 0, TAU); c.stroke(); }
    } else {
      c.beginPath(); const n = k % 12 === 0 ? 9 : k % 12 === 2 ? 6 : 32;
      for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = r * (1 + .07 * Math.sin(i * 8.3 + k)); i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); c.stroke();
      c.save(); circle(c, 0, 0, r * .93); c.clip(); c.strokeStyle = accent; c.globalAlpha = .6;
      if (k % 12 === 0) {
        for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo(-r, j * r * .4 - r); c.lineTo(-r * .25, j * r * .4 - r * .45); c.lineTo(r * .1, j * r * .4 - r * .7); c.lineTo(r, j * r * .4 - r * .2); c.stroke(); }
      } else if (k % 12 === 2) {
        for (let j=0;j<4;j++) { c.beginPath(); c.ellipse(0, j*18-r*.5, r*.9, 14+j*4, -.3, 0, TAU); c.stroke(); }
      } else if (k % 12 === 4) {
        for(let j=0;j<6;j++){c.beginPath();c.moveTo(-r,j*18-r);c.bezierCurveTo(-r*.4,j*18-r-20,r*.3,j*18-r+30,r,j*18-r);c.stroke();}
      } else if (k % 12 === 9) {
        for(let j=0;j<3;j++){c.save();c.rotate(j*TAU/3+time*.1);c.beginPath();c.moveTo(-r*.7,-r*.4);c.lineTo(r*.1,-r*.1);c.lineTo(-r*.2,r*.2);c.lineTo(r*.65,r*.5);c.stroke();c.restore();}
      } else if (k % 12 === 8) {
        c.lineWidth=7;circle(c,0,0,r*.62);c.stroke();c.fillStyle='#06121a';circle(c,0,0,r*.45);c.fill();
        c.fillStyle=accent;circle(c,-r*.3,-r*.35,r*.1);c.fill();
      } else if (k % 12 === 10) {
        c.fillStyle=accent;c.globalAlpha=.35;c.beginPath();c.moveTo(-r,-r*.5);c.lineTo(r,r*.15);c.lineTo(r,r*.5);c.lineTo(-r,-r*.15);c.fill();
        c.globalAlpha=.85;c.beginPath();c.moveTo(-r*.7,r*.6);c.lineTo(r*.65,-r*.65);c.stroke();
      } else if (k % 12 === 6) {
        for (let j = 0; j < 9; j++) { const a = j * 2.4 + time * .03; circle(c, Math.cos(a) * r * .6, Math.sin(a) * r * .6, 4 + j % 3); c.fillStyle = j % 2 ? accent : color; c.fill(); } c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r * .2, -r, r * .2, r, r, 0); c.stroke();
      } else { for (let j = 1; j < 6; j++) { c.beginPath(); c.ellipse(r * .14, -r * .1, r * j / 6, r * j / 8, .5, 0, TAU); c.stroke(); } }
      c.restore();
    }
    c.restore();
  }
  // Labels are a second pass so neighbouring bodies never paint over a name.
  function label(c, world, family, scale, labelled) {
    const r = world.radius || 48, color = family.color || '#65e2cb';
    c.save(); c.translate(world.x, world.y);
    const zoomedOut = scale < .6, lk = Math.max(1, .78 / scale), nameSize = 12 * lk;
    if (!zoomedOut || labelled) {
      c.fillStyle = '#d7eee9'; c.font = (zoomedOut ? 'bold ' : '') + nameSize + 'px monospace'; c.textAlign = 'center'; c.fillText(world.name.toUpperCase(), 0, r + 14 + nameSize);
      if (!zoomedOut) { c.fillStyle = color; c.font = '9px monospace'; c.fillText((family.name || 'UNKNOWN WORLD').toUpperCase() + (world.surveyed ? ' · AWAKENED' : ''), 0, r + 40); }
    }
    c.restore();
  }
  function drawWorld(c, s, view, time) {
    time = time || 0; const width = view.width, height = view.height, scale = view.scale || .75, cam = view.camera || s.ship;
    c.save(); c.fillStyle = ['#071d24','#111a30','#20172f','#30151e'][Math.min(3,Math.floor(Math.hypot(s.ship.x,s.ship.y)/1500))]; c.fillRect(0, 0, width, height);
    for (let i = 0; i < 100; i++) { const x = ((i * 179.23 - cam.x * .04) % width + width) % width, y = ((i * i * 47.17 - cam.y * .04) % height + height) % height; c.globalAlpha = .18 + (i % 4) * .1; c.fillStyle = i % 5 ? '#92c9d8' : '#e9d6ad'; c.fillRect(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2); } c.globalAlpha = 1;
    const ak = Math.max(1, .9 / scale);
    c.translate(width / 2, height / 2); c.scale(scale, scale); c.translate(-cam.x, -cam.y);
    c.strokeStyle = '#17303b'; c.lineWidth = 1 / scale; const step = 250; const left = cam.x - width / scale / 2, top = cam.y - height / scale / 2;
    for (let x = Math.floor(left / step) * step; x < left + width / scale; x += step) { c.beginPath(); c.moveTo(x, top); c.lineTo(x, top + height / scale); c.stroke(); }
    for (let y = Math.floor(top / step) * step; y < top + height / scale; y += step) { c.beginPath(); c.moveTo(left, y); c.lineTo(left + width / scale, y); c.stroke(); }
    (s.currents || []).forEach(link => { const a = anchor(s, link.from), b = anchor(s, link.to); if (a && b) band(c, a, b, link.color || (W.WorldFamilies[a.family] || {}).color || '#59e4cb', time, false, s.modifiers && s.modifiers.currentWidth, ak); });
    if (s.choice) (s.choice.anchors || []).forEach(dest => {
      const source=s.choice.world, inward=Math.hypot(dest.x,dest.y)<Math.hypot(source.x,source.y);
      c.save(); c.globalAlpha=s.hoverAnchor&&s.hoverAnchor!==dest.id?.35:1;
      band(c,source,dest,inward?'#83f5cc':'#f1c18b',time,true,s.hoverAnchor===dest.id?25:0,ak);
      const x=source.x+(dest.x-source.x)*.62,y=source.y+(dest.y-source.y)*.62;
      const tag=(inward?'HOMEWARD':'OUTWARD')+' · '+W.flightLeg(s,Math.hypot(dest.x-source.x,dest.y-source.y),true).fuel.toFixed(1)+' F';
      c.fillStyle='#0a1724';c.fillRect(x-7*ak,y-14*ak,170*ak,23*ak);
      c.fillStyle=inward?'#a8ffe1':'#ffdbad';c.font='bold '+10*ak+'px monospace';c.fillText(tag,x,y);
      c.restore();
    });
    const flip = s.reversals > 0 && s.selected && (s.currents || []).find(cur => cur.from === s.selected.id);
    if (flip) {
      const a=anchor(s,flip.from),b=anchor(s,flip.to);
      if(a&&b){
        band(c,b,a,'#ff77d6',time,true,0,ak);
        c.save();c.fillStyle='#ffd889';c.font='bold '+12*ak+'px monospace';
        c.fillText('MIRROR PREVIEW · REVERSED →',(a.x+b.x)/2,(a.y+b.y)/2-30*ak);c.restore();
      }
    }
    // Keep the expensive direct chord visible beside the luminous current route.
    // Hidden while an anchor choice is open: the anchor bands carry their own price tags there.
    if(!s.choice){const destination=s.selected || s.world.home, route=W.routePreview(s,destination);
    c.save();c.strokeStyle='#df9a80';c.globalAlpha=.6;c.lineWidth=1.5*ak;c.setLineDash([7*ak,9*ak]);
    c.beginPath();c.moveTo(s.ship.x,s.ship.y);c.lineTo(destination.x,destination.y);c.stroke();
    c.setLineDash([]);c.globalAlpha=.95;c.strokeStyle='#b6ffe1';c.lineWidth=4*ak;
    c.beginPath();route.path.forEach((a,i)=>i?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y));c.stroke();
    c.fillStyle='#eafff6';c.font='bold '+11*ak+'px monospace';c.textAlign='left';
    c.fillText('DIRECT '+route.directFuel.toFixed(1)+' F',s.ship.x+35*ak,s.ship.y-65*ak);
    c.fillText('VIA CURRENTS '+route.fuel.toFixed(1)+' F',s.ship.x+35*ak,s.ship.y-48*ak);
    c.restore();}
    const home = s.world.home;
    c.save(); c.translate(home.x, home.y); c.strokeStyle = '#eed99b'; c.fillStyle = '#e9d38e'; c.shadowColor = '#ffe3a0'; c.shadowBlur = 24; circle(c, 0, 0, 42); c.stroke(); circle(c, 0, 0, 64); c.globalAlpha = .3; c.stroke(); c.globalAlpha = 1; c.fillRect(-8, -28, 16, 56); c.fillRect(-27, -10, 54, 20); c.shadowBlur = 0; c.fillStyle = '#f6e8bd'; c.font = 'bold 13px monospace'; c.textAlign = 'center'; c.font = 'bold ' + 13 * Math.max(1, .78 / scale) + 'px monospace'; c.fillText('HOME LANTERN', 0, 76 + 13 * Math.max(1, .78 / scale)); c.restore();
    const shown = [];
    s.world.worlds.forEach(world => {
      if (!world.known) return;
      if (Math.abs(world.x - cam.x) > width / scale / 2 + 150 || Math.abs(world.y - cam.y) > height / scale / 2 + 150) return;
      body(c, world, W.WorldFamilies[world.family] || {}, time, scale, world.surveyed || world.backbone || world === s.selected); shown.push(world);
      (world.sites || []).forEach(site => {
        if(!site.done&&!site.coordinate){const rule=W.DiscoveryRules.find(r=>r.id===site.ruleId);c.save();c.fillStyle=rule.kind==='fuel'?'#ffcf78':'#b4e9ef';c.font='bold '+12*ak+'px monospace';c.textAlign='center';c.fillText(rule.kind==='fuel'?'♦ F':rule.kind==='reverse'?'↔':'⌁',site.x,site.y-13*ak);c.restore();}
 c.strokeStyle = site.coordinate ? '#f2d286' : site.done ? '#486467' : '#9eeddb'; c.lineWidth = 1.5; circle(c, site.x, site.y, site.coordinate ? 10 : 6); c.stroke(); if (site.done) { c.fillStyle = '#74d5b6'; circle(c, site.x, site.y, 2.5); c.fill(); } else if (site.coordinate) { c.fillStyle = '#f2d286'; c.font = 'bold ' + 11 * Math.max(1, .78 / scale) + 'px monospace'; c.textAlign = 'center'; c.fillText('COORD ' + site.coordinate, site.x, site.y - 16); } });
    });
    shown.forEach(world => label(c, world, W.WorldFamilies[world.family] || {}, scale, world.surveyed || world.backbone || world === s.selected));
    if (s.selected) { c.strokeStyle = '#f2d693'; c.lineWidth = 1; c.setLineDash([5, 7]); circle(c, s.selected.x, s.selected.y, (s.selected.radius || 48) + 17); c.stroke(); c.beginPath(); c.moveTo(s.ship.x, s.ship.y); c.lineTo(s.selected.x, s.selected.y); c.stroke(); c.setLineDash([]); }
    if (s.scanTarget && s.scanProgress > 0) { const target = s.scanTarget.id === 'dock' ? home : s.scanTarget; c.strokeStyle = '#d2fff0'; c.lineWidth = 3; c.beginPath(); c.arc(target.x, target.y, 26 + s.scanProgress * 5, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, s.scanProgress / W.scanDuration(s))); c.stroke(); }
    const sh = s.ship; c.save(); c.translate(sh.x, sh.y); c.rotate(sh.angle || 0); const sk = Math.max(1, .6 / scale); c.scale(sk, sk);
    if(s.activeCurrent){c.strokeStyle='#eafff6';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(-12-i*9,0,22+i*3,-.8,.8);c.stroke();}}
    const speed = Math.hypot(sh.vx || 0, sh.vy || 0); if(s.thrusting){c.fillStyle = '#58dded'; c.globalAlpha = .7; c.beginPath(); c.moveTo(-15, -6); c.lineTo(-24 - Math.min(speed * .15, 28) * (.8 + Math.sin(time * 30) * .2), 0); c.lineTo(-15, 6); c.fill(); c.globalAlpha = 1;}
    c.shadowColor = '#a3fff2'; c.shadowBlur = 13; c.fillStyle = '#d4f7e9'; c.strokeStyle = '#78cdbd'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-17, -13); c.lineTo(19, -13); c.lineTo(26, -8); c.lineTo(-3, -6); c.lineTo(-3, 6); c.lineTo(26, 8); c.lineTo(19, 13); c.lineTo(-17, 13); c.closePath(); c.fill(); c.stroke(); c.shadowBlur = 0; c.fillStyle = '#0b3641'; c.fillRect(-12, -5, 6, 10); c.fillStyle = '#f4cf80'; c.fillRect(-19, -5, 4, 10); c.restore();
    c.restore();
  }
  W.drawWorld = drawWorld;
})();
