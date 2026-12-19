// SELAT API — sky, sea, islands, volcano, runway, rings, ash walls.
// One golden-hour voice: ember horizon, teal strait, ash-grey volcano.
'use strict';
SA.drawSkySea = function (c, G) {
  const p = G.plane, night = G.world.night, t = p.time;
  const horizon = SA.H * 0.46 + p.pitch * 260;
  const sky = c.createLinearGradient(0, 0, 0, horizon + 60);
  if (night) { sky.addColorStop(0, '#070b24'); sky.addColorStop(0.7, '#1c1a44'); sky.addColorStop(1, '#5a2d52'); }
  else {
    sky.addColorStop(0, '#232a63'); sky.addColorStop(0.38, '#7a3b6e');
    sky.addColorStop(0.72, '#e85d4a'); sky.addColorStop(1, '#ffb454');
  }
  c.fillStyle = sky; c.fillRect(0, 0, SA.W, horizon + 2);
  // sun (or moon) low over the strait, drifting with heading
  const sunX = SA.W * 0.72 - ((p.heading - 90) * 6), sunY = horizon - (night ? 190 : 86);
  const glow = c.createRadialGradient(sunX, sunY, 4, sunX, sunY, 260);
  glow.addColorStop(0, night ? 'rgba(220,228,255,0.9)' : 'rgba(255,214,140,0.95)');
  glow.addColorStop(0.18, night ? 'rgba(160,170,255,0.35)' : 'rgba(255,150,80,0.45)');
  glow.addColorStop(1, 'rgba(255,120,60,0)');
  c.fillStyle = glow; c.fillRect(sunX - 280, sunY - 280, 560, 560);
  c.beginPath(); c.arc(sunX, sunY, night ? 30 : 44, 0, 7);
  c.fillStyle = night ? '#e8ecff' : '#fff0c0'; c.fill();
  if (night) for (let i = 0; i < 90; i++) {
    c.fillStyle = 'rgba(255,255,255,' + (0.35 + SA.hash(i) * 0.6) + ')';
    c.fillRect(SA.hash(i * 3) * SA.W, SA.hash(i * 7) * horizon * 0.8, 2, 2);
  }
  // layered cloud bands, lit from below
  for (let i = 0; i < 14; i++) {
    const cy = 40 + SA.hash(i * 11) * (horizon - 120);
    const cx = ((SA.hash(i * 13) * 1600 - p.z * 0.02 - t * 4) % 1600 + 1600) % 1600 - 160;
    const w = 180 + SA.hash(i * 17) * 320;
    c.save(); c.globalAlpha = night ? 0.35 : 0.55;
    c.fillStyle = night ? '#23204d' : (i % 3 ? '#8a4470' : '#d96a5e');
    c.beginPath(); c.ellipse(cx, cy, w / 2, 13 + SA.hash(i) * 12, 0, 0, 7); c.fill();
    c.fillStyle = night ? '#3a3570' : '#ffb98a';
    c.beginPath(); c.ellipse(cx, cy + 9, w / 2.4, 7, 0, 0, 7); c.fill();
    c.restore();
  }
  // birds riding the strait wind
  c.strokeStyle = 'rgba(20,16,40,0.8)'; c.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 190 + t * 26) % 1400) - 60, by = 120 + SA.hash(i * 5) * 130 + Math.sin(t * 2 + i) * 6;
    const flap = Math.sin(t * 9 + i * 2) * 6;
    c.beginPath(); c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx, by - 5, bx + 13, by + flap); c.stroke();
  }
  // sea
  const sea = c.createLinearGradient(0, horizon, 0, SA.H);
  if (night) { sea.addColorStop(0, '#14304e'); sea.addColorStop(1, '#050f22'); }
  else { sea.addColorStop(0, '#c65f4e'); sea.addColorStop(0.14, '#7a4a63'); sea.addColorStop(0.4, '#14506b'); sea.addColorStop(1, '#06283f'); }
  c.fillStyle = sea; c.fillRect(0, horizon, SA.W, SA.H - horizon);
  // sun glint path + moving wave sparkle, perspective rows
  for (let row = 0; row < 42; row++) {
    const zz = p.z + 160 + row * row * 7;
    const y = SA.groundY(p, zz);
    if (y > SA.H + 10 || y < horizon) continue;
    const spread = 30 + row * 13;
    for (let k = 0; k < 5; k++) {
      const hsh = SA.hash(row * 31 + k * 7 + Math.floor(p.z / 90));
      const gx = sunX + (hsh - 0.5) * spread * 2.4;
      c.fillStyle = night ? 'rgba(200,215,255,0.5)' : 'rgba(255,196,110,' + (0.25 + hsh * 0.55) + ')';
      c.fillRect(gx, y, 8 + row * 1.5, 2.4);
    }
    c.fillStyle = 'rgba(140,230,220,0.13)';
    for (let k = 0; k < 6; k++) {
      const hsh = SA.hash(row * 53 + k * 19 + Math.floor(p.z / 90));
      c.fillRect(hsh * SA.W, y + 3, 16 + row * 2, 2);
    }
  }
};
SA.drawIsland = function (c, G, isl) {
  const p = G.plane;
  const base = SA.project(p, isl.x, 0, isl.z);
  if (!base || base.dz > 9000) return;
  const gy = SA.groundY(p, isl.z);
  const w = isl.r * base.sc * 0.62, h = isl.h * base.sc * 0.16;
  if (w < 3) return;
  c.save();
  // wake / shallows ring
  c.beginPath(); c.ellipse(base.x, gy, w * 1.18, Math.max(3, w * 0.1), 0, 0, 7);
  c.fillStyle = 'rgba(83,245,210,0.12)'; c.fill();
  // landmass with a lit ridge
  const grad = c.createLinearGradient(base.x - w, gy - h, base.x + w, gy);
  grad.addColorStop(0, '#3d7a5c'); grad.addColorStop(0.55, SA.PAL.land); grad.addColorStop(1, SA.PAL.landDark);
  c.beginPath();
  c.moveTo(base.x - w, gy);
  c.quadraticCurveTo(base.x - w * 0.45, gy - h, base.x, gy - h * 1.06);
  c.quadraticCurveTo(base.x + w * 0.5, gy - h * 0.8, base.x + w, gy);
  c.closePath(); c.fillStyle = grad; c.fill();
  c.strokeStyle = 'rgba(255,180,84,0.5)'; c.lineWidth = Math.max(1, w * 0.008); c.stroke();
  // palms + village lights when close enough to read
  if (w > 60) {
    c.strokeStyle = '#123528'; c.lineWidth = Math.max(1.4, w * 0.01);
    for (let i = 0; i < isl.palms; i++) {
      const px = base.x + (SA.hash(isl.z + i) - 0.5) * w * 1.2;
      const py = gy - h * (0.25 + SA.hash(i * 3 + isl.z) * 0.45);
      const ph = w * 0.09;
      c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + ph * 0.3, py - ph, px + ph * 0.55, py - ph * 1.25); c.stroke();
      for (let f = 0; f < 5; f++) {
        const a = -0.4 - f * 0.55;
        c.beginPath(); c.moveTo(px + ph * 0.55, py - ph * 1.25);
        c.lineTo(px + ph * 0.55 + Math.cos(a) * ph * 0.7, py - ph * 1.25 + Math.sin(a) * ph * 0.5); c.stroke();
      }
    }
    if (isl.village) for (let i = 0; i < 9; i++) {
      const vx = base.x + (SA.hash(isl.z * 2 + i) - 0.5) * w * 1.15;
      const vy = gy - h * (0.08 + SA.hash(i * 9 + isl.z) * 0.3);
      c.fillStyle = '#ffd98a'; c.shadowColor = '#ffb454'; c.shadowBlur = 8;
      c.fillRect(vx, vy, Math.max(2, w * 0.016), Math.max(2, w * 0.016));
      c.shadowBlur = 0;
    }
  }
  c.restore();
};
SA.drawVolcano = function (c, G) {
  const p = G.plane, v = G.world.volcano;
  const base = SA.project(p, v.x, 0, v.z);
  if (!base) return;
  const gy = SA.groundY(p, v.z);
  const w = v.r * base.sc * 0.62, h = v.h * base.sc * 0.16;
  if (w < 8) return;
  c.save();
  const grad = c.createLinearGradient(base.x - w, gy - h, base.x + w, gy);
  grad.addColorStop(0, '#6b5570'); grad.addColorStop(0.5, '#463a52'); grad.addColorStop(1, '#241d33');
  c.beginPath();
  c.moveTo(base.x - w, gy);
  c.lineTo(base.x - w * 0.16, gy - h); c.lineTo(base.x + w * 0.16, gy - h);
  c.lineTo(base.x + w, gy); c.closePath();
  c.fillStyle = grad; c.fill();
  // lava seams + crater glow
  c.strokeStyle = 'rgba(255,107,53,0.85)'; c.lineWidth = Math.max(1.2, w * 0.008);
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(base.x + (i - 1.5) * w * 0.07, gy - h * 0.98);
    c.quadraticCurveTo(base.x + (i - 1.5) * w * 0.22, gy - h * 0.55, base.x + (i - 1.5) * w * 0.34, gy - h * 0.12);
    c.stroke();
  }
  c.beginPath(); c.ellipse(base.x, gy - h, w * 0.17, h * 0.045, 0, 0, 7);
  c.fillStyle = '#ff8c42'; c.shadowColor = '#ff6b35'; c.shadowBlur = 26; c.fill(); c.shadowBlur = 0;
  // ash plume drifting across the sky
  for (let i = 0; i < 16; i++) {
    const t01 = i / 15;
    const px = base.x + t01 * w * 1.5 + Math.sin(p.time * 0.7 + i) * w * 0.03;
    const py = gy - h - t01 * h * 0.85;
    const pr = w * (0.1 + t01 * 0.3);
    c.beginPath(); c.ellipse(px, py, pr * 1.25, pr * 0.34, -0.18, 0, 7);
    c.fillStyle = 'rgba(58,51,72,' + (0.4 - t01 * 0.22) + ')'; c.fill();
    c.beginPath(); c.ellipse(px, py - pr * 0.22, pr * 0.8, pr * 0.3, -0.18, 0, 7);
    c.fillStyle = 'rgba(255,150,110,' + (0.2 - t01 * 0.1) + ')'; c.fill();
  }
  c.restore();
};
SA.drawRunwayAndZones = function (c, G) {
  const p = G.plane, rw = G.world.runway;
  const near = SA.project(p, rw.x, 0, rw.z - rw.len / 2);
  const far = SA.project(p, rw.x, 0, rw.z + rw.len / 2);
  if (near && far) {
    const gyN = SA.groundY(p, rw.z - rw.len / 2), gyF = SA.groundY(p, rw.z + rw.len / 2);
    const wN = 130 * near.sc * 0.62, wF = 130 * far.sc * 0.62;
    // island the strip sits on
    c.beginPath(); c.ellipse((near.x + far.x) / 2, (gyN + gyF) / 2, wN * 2.6, Math.max(8, (gyN - gyF) * 0.9), 0, 0, 7);
    c.fillStyle = SA.PAL.land; c.fill();
    // strip with threshold bars, centreline, edge lights
    c.beginPath();
    c.moveTo(near.x - wN, gyN); c.lineTo(near.x + wN, gyN);
    c.lineTo(far.x + wF, gyF); c.lineTo(far.x - wF, gyF); c.closePath();
    c.fillStyle = '#2b2f45'; c.fill();
    c.strokeStyle = '#fff3d6'; c.lineWidth = Math.max(1.4, wN * 0.03); c.stroke();
    c.strokeStyle = '#ffd98a'; c.setLineDash([Math.max(4, wN * 0.22), Math.max(4, wN * 0.18)]);
    c.beginPath(); c.moveTo(near.x, gyN); c.lineTo(far.x, gyF); c.stroke(); c.setLineDash([]);
    for (let i = 0; i <= 8; i++) {
      const t01 = i / 8, lx = SA.lerp(near.x, far.x, t01), ly = SA.lerp(gyN, gyF, t01);
      const lw = SA.lerp(wN, wF, t01);
      c.fillStyle = '#53f5d2'; c.shadowColor = '#53f5d2'; c.shadowBlur = 10;
      c.beginPath(); c.arc(lx - lw, ly, Math.max(1.6, lw * 0.07), 0, 7); c.fill();
      c.beginPath(); c.arc(lx + lw, ly, Math.max(1.6, lw * 0.07), 0, 7); c.fill();
      c.shadowBlur = 0;
    }
    if (near.dz < 2400) SA.text(c, '▼ TUMBAK STRIP', far.x, gyF - 44, 24, '#53f5d2', 'center');
  }
  // drop raft + pickup bay markers
  const dz = SA.project(p, G.world.dropZone.x, 0, G.world.dropZone.z);
  if (dz && dz.dz < 5000 && !p.dropped && (G.world.sortie.goal === 'drop' || G.world.sortie.goal === 'mixed')) {
    const gy = SA.groundY(p, G.world.dropZone.z), w = G.world.dropZone.r * dz.sc * 0.62;
    c.beginPath(); c.ellipse(dz.x, gy, w, Math.max(3, w * 0.16), 0, 0, 7);
    c.strokeStyle = '#ffb454'; c.lineWidth = 3.5; c.setLineDash([12, 8]); c.stroke(); c.setLineDash([]);
    SA.text(c, 'DROP RAFT', dz.x, gy - 34, 21, '#ffb454', 'center');
  }
  const pk = SA.project(p, G.world.pickup.x, 0, G.world.pickup.z);
  if (pk && pk.dz < 5000 && !p.picked && G.world.sortie.goal === 'pickup') {
    const gy = SA.groundY(p, G.world.pickup.z);
    c.fillStyle = '#ff8fa3'; c.shadowColor = '#ff8fa3'; c.shadowBlur = 14;
    c.beginPath(); c.arc(pk.x, gy - 8, 7, 0, 7); c.fill(); c.shadowBlur = 0;
    SA.text(c, '✚ PICKUP BAY', pk.x, gy - 48, 21, '#ff8fa3', 'center');
  }
};
SA.drawRings = function (c, G) {
  const p = G.plane;
  const sorted = G.world.rings.slice().sort((a, b) => b.z - a.z);
  for (const r of sorted) {
    if (r.taken) continue;
    const pr = SA.project(p, r.x, r.alt, r.z);
    if (!pr || pr.dz > 8000) continue;
    const rad = Math.max(4, r.r * pr.sc * 0.52);
    const next = SA.nextObjective(G).z === r.z;
    c.save();
    c.globalAlpha = r.missed ? 0.22 : 1;
    c.beginPath(); c.arc(pr.x, pr.y, rad, 0, 7);
    c.strokeStyle = next ? '#ffd166' : SA.PAL.ring;
    c.lineWidth = Math.max(2.5, rad * 0.1);
    c.shadowColor = next ? '#ffb454' : SA.PAL.ring; c.shadowBlur = next ? 30 : 16;
    c.stroke(); c.shadowBlur = 0;
    c.beginPath(); c.arc(pr.x, pr.y, rad * 0.86, 0, 7);
    c.strokeStyle = 'rgba(255,243,214,0.85)'; c.lineWidth = Math.max(1.2, rad * 0.035); c.stroke();
    // chevrons pointing through the hoop
    c.fillStyle = next ? '#ffd166' : SA.PAL.ring;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + p.time * 0.8;
      const cxp = pr.x + Math.cos(a) * rad, cyp = pr.y + Math.sin(a) * rad;
      c.beginPath(); c.arc(cxp, cyp, Math.max(2, rad * 0.07), 0, 7); c.fill();
    }
    if (next && pr.dz < 3600) SA.text(c, 'NEXT RING ' + Math.round(pr.dz) + ' m', pr.x, pr.y - rad - 36, 23, '#ffd166', 'center');
    c.restore();
  }
};
SA.drawAshFronts = function (c, G) {
  const p = G.plane;
  for (const f of G.fronts) {
    const pr = SA.project(p, 0, 900, f.z);
    if (!pr || pr.dz > 7000 || pr.dz < -600) continue;
    const horizon = SA.H * 0.46 + p.pitch * 260;
    const wallH = Math.min(560, 1500 * pr.sc * 0.16 + 120);
    const gap = SA.project(p, f.gapX, 900, f.z);
    c.save();
    // towering ash wall: one billowing curtain with a visibly open flank
    const gapHalf = gap ? 190 * pr.sc * 0.62 + 70 : 0;
    const grad = c.createLinearGradient(0, horizon - wallH, 0, horizon + 110);
    grad.addColorStop(0, 'rgba(38,32,54,0.94)');
    grad.addColorStop(0.65, 'rgba(62,50,76,0.88)');
    grad.addColorStop(1, 'rgba(92,72,92,0.5)');
    const curtain = (x0, x1) => {
      if (x1 - x0 < 8) return;
      c.beginPath(); c.moveTo(x0, horizon + 110);
      for (let x = x0; x <= x1; x += 46) {
        const lift = wallH * (0.82 + SA.hash(Math.round(x / 46) * 7 + f.idx) * 0.3);
        c.quadraticCurveTo(x + 23, horizon - lift - 34, x + 46, horizon - lift + 22);
      }
      c.lineTo(x1, horizon + 110); c.closePath();
      c.fillStyle = grad; c.fill();
    };
    if (gap) { curtain(-60, gap.x - gapHalf); curtain(gap.x + gapHalf, SA.W + 60); }
    else curtain(-60, SA.W + 60);
    // soft billows along the curtain face
    for (let i = 0; i < 22; i++) {
      const bx = SA.hash(i * 17 + f.idx) * SA.W;
      if (gap && Math.abs(bx - gap.x) < gapHalf) continue;
      const by = horizon - SA.hash(i * 23) * wallH * 0.85;
      c.beginPath(); c.ellipse(bx, by, 90, 42, 0, 0, 7);
      c.fillStyle = 'rgba(30,25,46,0.35)'; c.fill();
    }
    // ember flecks inside the wall
    for (let i = 0; i < 40; i++) {
      const ex = SA.hash(i * 13 + Math.floor(p.time * 2)) * SA.W;
      const ey = horizon - SA.hash(i * 29) * wallH * 0.8;
      c.fillStyle = 'rgba(255,140,66,0.9)'; c.fillRect(ex, ey, 3, 3);
    }
    if (gap && pr.dz < 4500 && SA.nearestFront(G.fronts, p) === f) {
      const gx = SA.clamp(gap.x, 240, 900);
      SA.text(c, 'OPEN FLANK → DIVERT ' + Math.round(pr.dz) + ' m', gx, 196, 25, '#7bed6a', 'center');
    }
    c.restore();
  }
};
SA.drawWorld = function (c, G) {
  SA.drawSkySea(c, G);
  const p = G.plane;
  const far = G.world.islands.filter(i => i.z > p.z - 300).sort((a, b) => b.z - a.z);
  for (const isl of far) SA.drawIsland(c, G, isl);
  SA.drawVolcano(c, G);
  SA.drawRunwayAndZones(c, G);
  SA.drawAshFronts(c, G);
  SA.drawRings(c, G);
};
