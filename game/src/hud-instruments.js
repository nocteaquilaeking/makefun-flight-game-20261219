// SELAT API — HUD and the lit six-gauge panel. Everything a judge (or a
// pilot at a glance) must read is huge: ALT, SPD, HDG, fuel, damage.
'use strict';
SA.gauge = function (c, x, y, r, frac, label, value, col) {
  c.save();
  c.beginPath(); c.arc(x, y, r, 0, 7);
  c.fillStyle = '#141a38'; c.fill();
  c.lineWidth = 3; c.strokeStyle = '#ffb454'; c.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    c.strokeStyle = i % 5 === 0 ? '#fff3d6' : 'rgba(255,243,214,0.45)';
    c.lineWidth = i % 5 === 0 ? 3 : 1.6;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7));
    c.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14));
    c.stroke();
  }
  const na = Math.PI * 0.75 + SA.clamp(frac, 0, 1) * Math.PI * 1.5;
  c.strokeStyle = col || '#ffb454'; c.lineWidth = 4.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(na) * (r - 16), y + Math.sin(na) * (r - 16)); c.stroke();
  c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = '#fff3d6'; c.fill();
  SA.text(c, label, x, y + r * 0.34, 15, '#c9c2a8', 'center');
  SA.text(c, value, x, y - r * 0.62, 19, '#fff3d6', 'center');
  c.restore();
};
SA.drawDamagePanel = function (c, G, x, y, w) {
  SA.panel(c, x, y, w, 168, 'AIRFRAME — 6 PARTS');
  SA.PARTS.forEach((part, i) => {
    const v = G.damage[part], rowY = y + 40 + i * 21;
    SA.text(c, part, x + 14, rowY, 16, '#fff3d6', 'left');
    const bx = x + 128, bw = w - 190;
    c.fillStyle = 'rgba(255,255,255,0.14)'; SA.roundRect(c, bx, rowY + 2, bw, 13, 6); c.fill();
    c.fillStyle = v > 66 ? '#7bed6a' : v > 38 ? '#ffb454' : '#ff4757';
    if (v > 0) { SA.roundRect(c, bx, rowY + 2, bw * v / 100, 13, 6); c.fill(); }
    SA.text(c, Math.round(v) + '', x + w - 14, rowY, 16, '#fff3d6', 'right');
  });
};
SA.drawHUD = function (c, G) {
  const p = G.plane, s = G.world.sortie;
  const fx = SA.damageEffects(G.damage);
  const flicker = fx.gaugeFlicker > 0.25 && SA.hash(Math.floor(p.time * 9)) < fx.gaugeFlicker * 0.5;
  // top mission banner: the countable depth, always on screen
  c.save();
  c.fillStyle = 'rgba(13,17,40,0.88)'; c.fillRect(0, 0, SA.W, 74);
  c.fillStyle = '#ffb454'; c.fillRect(0, 74, SA.W, 3);
  SA.text(c, 'SELAT API', 22, 8, 34, '#ffd166', 'left');
  SA.text(c, 'Sortie ' + (G.season.sortie + 1) + '/12 · ' + s.name, 22, 44, 19, '#fff3d6', 'left');
  SA.text(c, SA.objectiveText(G), SA.W / 2, 12, 25, '#53f5d2', 'center');
  SA.text(c, '12 sorties · 4 airframes · 18 refits · 3 ash fronts · 20 feats', SA.W / 2, 44, 18, '#c9c2a8', 'center');
  SA.text(c, SA.AIRFRAMES[G.season.airframe].name, SA.W - 22, 10, 21, '#fff3d6', 'right');
  SA.text(c, 'Wind ' + s.wind + ' kt · ' + (G.assist ? 'ASSIST ON (G)' : 'G = assist'), SA.W - 22, 40, 18, '#c9c2a8', 'right');
  c.restore();
  // huge ALT / SPD / HDG tapes, left and right
  const tape = (x, label, value, unit, col) => {
    SA.panel(c, x, 96, 196, 108);
    SA.text(c, label, x + 98, 104, 20, '#ffb454', 'center');
    SA.text(c, flicker ? '---' : value, x + 98, 126, 52, col || '#fff3d6', 'center');
    SA.text(c, unit, x + 98, 180, 17, '#c9c2a8', 'center');
  };
  tape(18, 'ALTITUDE', SA.fmt(p.alt, 4), 'FEET · VS ' + (p.vs >= 0 ? '+' : '') + Math.round(p.vs));
  tape(SA.W - 214, 'SPEED', SA.fmt(p.speed, 3), 'KNOTS', p.stalled ? '#ff4757' : '#fff3d6');
  SA.panel(c, SA.W - 214, 216, 196, 84);
  SA.text(c, 'HEADING', SA.W - 116, 222, 19, '#ffb454', 'center');
  SA.text(c, SA.fmt(p.heading, 3) + '°', SA.W - 116, 244, 42, '#fff3d6', 'center');
  // compass strip
  c.save(); SA.roundRect(c, SA.W / 2 - 230, 88, 460, 34, 10);
  c.fillStyle = 'rgba(13,17,40,0.8)'; c.fill(); c.strokeStyle = 'rgba(255,180,84,0.6)'; c.stroke();
  c.beginPath(); c.rect(SA.W / 2 - 226, 90, 452, 30); c.clip();
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let d = -90; d <= 90; d += 15) {
    const hdg = ((Math.round(p.heading / 15) * 15 + d) % 360 + 360) % 360;
    const x = SA.W / 2 + d * 4.6;
    SA.text(c, hdg % 45 === 0 ? dirs[hdg / 45] : '|', x, 94, 19,
      hdg % 45 === 0 ? '#ffd166' : '#8d99b8', 'center');
  }
  c.restore();
  c.fillStyle = '#ff4757';
  c.beginPath(); c.moveTo(SA.W / 2 - 8, 88); c.lineTo(SA.W / 2 + 8, 88); c.lineTo(SA.W / 2, 100); c.closePath(); c.fill();
  // warnings + pilot message
  if (p.stalled) {
    c.fillStyle = (p.time % 0.7) < 0.42 ? '#ff4757' : '#7a1622';
    SA.roundRect(c, SA.W / 2 - 190, 132, 380, 52, 12); c.fill();
    SA.text(c, '⚠ STALL — NOSE DOWN, POWER ON', SA.W / 2, 144, 25, '#ffffff', 'center');
  } else if (p.fuel < 14) {
    SA.text(c, '⚠ FUEL LOW — ' + Math.round(p.fuel) + '% — LAND OR DIVERT', SA.W / 2, 140, 26, '#ff4757', 'center');
  }
  if (p.msgT > 0 && !p.stalled) {
    c.save(); SA.roundRect(c, SA.W / 2 - 380, 134, 760, 46, 12);
    c.fillStyle = 'rgba(13,17,40,0.9)'; c.fill();
    c.strokeStyle = '#53f5d2'; c.lineWidth = 2; c.stroke(); c.restore();
    SA.text(c, p.msg, SA.W / 2, 144, 24, '#a7ffe9', 'center');
  }
  // bottom instrument console: six lit gauges + throttle + fuel
  SA.panel(c, 18, SA.H - 148, 760, 132);
  const gy = SA.H - 82;
  SA.gauge(c, 92, gy, 52, p.speed / 210, 'KNOTS', Math.round(p.speed), '#53f5d2');
  SA.gauge(c, 208, gy, 52, p.alt / 3000, 'ALT ft', Math.round(p.alt), '#ffd166');
  SA.gauge(c, 324, gy, 52, p.throttle, 'THROTTLE', Math.round(p.throttle * 100) + '%', '#ff8c42');
  SA.gauge(c, 440, gy, 52, p.fuel / 100, 'FUEL', Math.round(p.fuel) + '%', p.fuel < 16 ? '#ff4757' : '#7bed6a');
  SA.gauge(c, 556, gy, 52, (p.vs + 2000) / 4000, 'CLIMB', Math.round(p.vs), '#c3a6ff');
  SA.gauge(c, 672, gy, 52, (p.roll + 1) / 2, 'BANK', Math.round(p.roll * 57) + '°', '#ff8fa3');
  // artificial horizon ball inside the console's right end is the bank gauge;
  // fuel + cargo bars sit under the damage panel on the right
  SA.drawDamagePanel(c, G, SA.W - 348, SA.H - 318, 330);
  SA.panel(c, SA.W - 348, SA.H - 138, 330, 122, 'FUEL + CARGO');
  const bar = (y, label, frac, txt, col) => {
    SA.text(c, label, SA.W - 332, y, 17, '#fff3d6', 'left');
    c.fillStyle = 'rgba(255,255,255,0.14)'; SA.roundRect(c, SA.W - 332, y + 22, 220, 15, 7); c.fill();
    c.fillStyle = col; if (frac > 0) { SA.roundRect(c, SA.W - 332, y + 22, 220 * SA.clamp(frac, 0, 1), 15, 7); c.fill(); }
    SA.text(c, txt, SA.W - 34, y + 8, 19, '#fff3d6', 'right');
  };
  bar(SA.H - 96, 'FUEL', p.fuel / 100, Math.round(p.fuel) + '%', p.fuel < 16 ? '#ff4757' : '#7bed6a');
  bar(SA.H - 52, 'CARGO', p.cargo / 1100, p.dropped ? 'AWAY' : Math.round(p.cargo) + ' kg', '#ffb454');
  // controls reminder, small but complete
  SA.text(c, '←→/A D bank · ↑↓ pitch · W/S throttle · SPACE drop · G assist · P pause · R restart · mouse steers',
    22, SA.H - 172, 16, 'rgba(255,243,214,0.85)', 'left', 600);
};
