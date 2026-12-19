// SELAT API — hangar (airframes, sortie board, fuel planner), briefing strip,
// and the graded debrief with season log, feats and refit choices.
'use strict';
SA.drawBackdrop = function (c, G) {
  // the strait at golden hour behind every menu, plane parked large
  const keep = { alt: G.plane.alt, z: G.plane.z, pitch: G.plane.pitch };
  G.plane.alt = 1100; G.plane.pitch = 0;
  SA.drawWorld(c, G);
  G.plane.alt = keep.alt; G.plane.z = keep.z; G.plane.pitch = keep.pitch;
  c.fillStyle = 'rgba(8,10,28,0.42)'; c.fillRect(0, 0, SA.W, SA.H);
};
SA.drawHangar = function (c, G) {
  SA.drawBackdrop(c, G);
  SA.text(c, 'SELAT API', 44, 26, 76, '#ffd166', 'left');
  SA.text(c, 'Volcano-relief seaplane over the ash strait — golden hour, every hour', 48, 108, 24, '#fff3d6', 'left');
  SA.text(c, '12 SORTIES · 4 AIRFRAMES · 18 REFITS · 3 ASH FRONTS · 6-PART DAMAGE · 20 FEATS',
    48, 140, 22, '#53f5d2', 'left');
  // airframe cards (click or 1-4)
  SA.AIRFRAMES.forEach((f, i) => {
    const x = 44 + i * 300, y = 182, sel = G.season.airframe === i;
    SA.panel(c, x, y, 282, 150);
    if (sel) { c.strokeStyle = '#53f5d2'; c.lineWidth = 4; SA.roundRect(c, x, y, 282, 150, 14); c.stroke(); }
    SA.text(c, (i + 1) + '  ' + f.name, x + 16, y + 12, 19, f.col, 'left');
    SA.text(c, f.note, x + 16, y + 42, 17, '#c9c2a8', 'left', 600);
    const stat = (yy, label, frac) => {
      SA.text(c, label, x + 16, yy, 15, '#fff3d6', 'left', 600);
      c.fillStyle = 'rgba(255,255,255,0.15)'; SA.roundRect(c, x + 92, yy + 2, 150, 11, 5); c.fill();
      c.fillStyle = f.col; SA.roundRect(c, x + 92, yy + 2, 150 * SA.clamp(frac, 0, 1), 11, 5); c.fill();
    };
    stat(y + 72, 'SPEED', f.speed / 1.3);
    stat(y + 94, 'FUEL', f.fuel / 150);
    stat(y + 116, 'CARGO', f.cargo / 1150);
    G.clickZones.push({ x, y, w: 282, h: 150, act: 'airframe:' + i });
  });
  // sortie board: all twelve, named, with goals and best grades
  SA.panel(c, 44, 352, 740, 330, 'SEASON BOARD — 12 SORTIES (click to choose)');
  SA.SORTIES.forEach((s, i) => {
    const col = i < 6 ? 0 : 1, row = i % 6;
    const x = 64 + col * 372, y = 392 + row * 47;
    const sel = G.season.sortie === i;
    if (sel) { c.fillStyle = 'rgba(83,245,210,0.18)'; SA.roundRect(c, x - 8, y - 4, 356, 42, 9); c.fill(); }
    const done = G.season.done[i] ? '✓ ' + (G.season.best[i] || '') : '·';
    SA.text(c, done + ' ' + (i + 1) + '. ' + s.name, x, y, 19, sel ? '#a7ffe9' : '#fff3d6', 'left');
    SA.text(c, s.goal.toUpperCase() + ' · ' + s.rings + ' rings · wind ' + s.wind + ' kt' + (s.ash ? ' · ash ×' + s.ash : ''),
      x + 26, y + 21, 15, '#c9c2a8', 'left', 600);
    G.clickZones.push({ x: x - 8, y: y - 4, w: 356, h: 42, act: 'sortie:' + i });
  });
  // fuel planner + refits/feats summary
  const plan = SA.fuelPlan(G.season, SA.SORTIES[G.season.sortie]);
  SA.panel(c, 808, 352, 428, 330, 'FUEL PLANNER — trade fuel vs cargo');
  SA.text(c, 'Fuel load   ' + G.season.fuelPlan + '%   (' + plan.litres + ' L)', 832, 392, 22, '#fff3d6', 'left');
  SA.text(c, 'Cargo       ' + G.season.cargoKg + ' kg', 832, 426, 22, '#fff3d6', 'left');
  SA.text(c, 'Range ' + plan.rangeKm + ' km · leg ' + plan.legKm + ' km', 832, 460, 21, '#53f5d2', 'left');
  SA.text(c, 'Reserve ' + plan.reserve + '% · divert ' + (plan.divertOk ? 'REACHABLE ✓' : 'NOT reachable ✗'),
    832, 490, 21, plan.divertOk ? '#7bed6a' : '#ff4757', 'left');
  // wrap verdict to two lines
  const words = plan.verdict.split(' '); let line = '', ly = 522;
  for (const w of words) {
    if ((line + ' ' + w).length > 38) { SA.text(c, line, 832, ly, 18, '#ffd166', 'left', 600); ly += 24; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  SA.text(c, line, 832, ly, 18, '#ffd166', 'left', 600);
  const btn = (x, y, label, act) => {
    SA.roundRect(c, x, y, 92, 40, 10); c.fillStyle = '#26304f'; c.fill();
    c.strokeStyle = '#ffb454'; c.lineWidth = 2; c.stroke();
    SA.text(c, label, x + 46, y + 9, 18, '#fff3d6', 'center');
    G.clickZones.push({ x, y, w: 92, h: 40, act });
  };
  btn(832, 578, 'FUEL −', 'fuel:-'); btn(932, 578, 'FUEL +', 'fuel:+');
  btn(1032, 578, 'CARGO −', 'cargo:-'); btn(1132, 578, 'CARGO +', 'cargo:+');
  SA.text(c, 'Refits fitted ' + G.season.refits.length + '/18 · Feats ' +
    Object.keys(G.season.feats).length + '/20', 832, 632, 19, '#c9c2a8', 'left', 600);
  // launch button + briefing
  const s = SA.SORTIES[G.season.sortie];
  SA.text(c, 'BRIEF: ' + s.brief, 44, 690, 20, '#ffd166', 'left');
  SA.roundRect(c, 980, 16, 256, 64, 14); c.fillStyle = '#ff6b35'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke();
  SA.text(c, '▶ FLY  (Enter)', 1108, 32, 30, '#ffffff', 'center');
  G.clickZones.push({ x: 980, y: 16, w: 256, h: 64, act: 'fly' });
};
SA.drawDebrief = function (c, G) {
  SA.drawBackdrop(c, G);
  const p = G.plane, land = p.landed || { grade: 'C', score: 0, word: '', touch: {} };
  SA.text(c, 'DEBRIEF — ' + G.world.sortie.name, 44, 30, 44, '#ffd166', 'left');
  // the grade, enormous
  SA.panel(c, 44, 96, 330, 330, 'LANDING GRADE');
  SA.text(c, land.grade, 209, 130, 190, land.grade === 'S' ? '#ffd166' : land.grade === 'A' ? '#7bed6a' : '#ffb454', 'center');
  SA.text(c, land.score + ' / 100', 209, 330, 34, '#fff3d6', 'center');
  SA.text(c, land.word, 209, 372, 19, '#c9c2a8', 'center', 600);
  const t = land.touch || {};
  SA.panel(c, 398, 96, 420, 330, 'TOUCHDOWN + SORTIE');
  const row = (y, k, v) => { SA.text(c, k, 424, y, 21, '#c9c2a8', 'left', 600); SA.text(c, v, 792, y, 21, '#fff3d6', 'right'); };
  row(140, 'Touchdown sink', Math.round(t.sink || 0) + ' fpm');
  row(176, 'Speed at touch', Math.round(t.speed || 0) + ' kt');
  row(212, 'Bank at touch', Math.round((t.roll || 0) * 57) + '°');
  row(248, 'Surface', t.onRunway ? 'Tumbak Strip ✓' : t.onWater ? 'Open water (hull)' : 'Island — rough');
  row(284, 'Rings', p.ringsHit + ' / ' + G.world.rings.length);
  row(320, 'Cargo', p.dropped ? 'dropped ' + (p.dropErr || 0) + ' m off raft' : (p.picked ? 'stretcher aboard ✓' : 'still aboard'));
  row(356, 'Fuel remaining', Math.round(p.fuel) + '%');
  row(392, 'Airframe health', Math.round(SA.PARTS.reduce((a, k) => a + G.damage[k], 0) / 6) + '% avg');
  SA.drawDamagePanel(c, G, 842, 96, 394);
  // season log + feats
  SA.panel(c, 44, 448, 640, 238, 'SEASON LOG');
  const log = G.season.log.slice(-7);
  if (!log.length) SA.text(c, 'First entry will be written when you land.', 68, 492, 20, '#c9c2a8', 'left', 600);
  log.forEach((entry, i) => SA.text(c, entry, 68, 490 + i * 27, 19, '#fff3d6', 'left', 600));
  SA.panel(c, 708, 448, 528, 238, 'FEATS ' + Object.keys(G.season.feats).length + '/20 — latest');
  Object.keys(G.season.feats).slice(-6).forEach((f, i) =>
    SA.text(c, '★ ' + f, 734, 490 + i * 27, 20, '#ffd166', 'left'));
  if (!Object.keys(G.season.feats).length)
    SA.text(c, 'No feats yet — the strait is waiting.', 734, 490, 20, '#c9c2a8', 'left', 600);
  // refit choice: pick 1 of 3 before the next sortie
  if (G.refitChoices && G.refitChoices.length) {
    SA.text(c, 'CHOOSE A REFIT (click or 1-3):', 44, 692, 20, '#53f5d2', 'left');
    G.refitChoices.forEach((r, i) => {
      const x = 380 + i * 292;
      SA.roundRect(c, x, 684, 276, 30, 9); c.fillStyle = '#26304f'; c.fill();
      c.strokeStyle = '#53f5d2'; c.lineWidth = 2; c.stroke();
      SA.text(c, (i + 1) + ' ' + r, x + 138, 689, 19, '#fff3d6', 'center');
      G.clickZones.push({ x, y: 684, w: 276, h: 30, act: 'refit:' + i });
    });
  } else {
    SA.text(c, 'Enter = hangar · N = next sortie', 44, 692, 21, '#53f5d2', 'left');
  }
};
SA.drawPaused = function (c, G) {
  c.fillStyle = 'rgba(8,10,28,0.62)'; c.fillRect(0, 0, SA.W, SA.H);
  SA.text(c, 'PAUSED', SA.W / 2, 250, 84, '#ffd166', 'center');
  SA.text(c, 'P resume · R restart sortie · H hangar', SA.W / 2, 360, 28, '#fff3d6', 'center');
  SA.text(c, 'Bank ←→/A D · Pitch ↑↓ · Throttle W/S · Drop SPACE · Assist G · Mouse steers', SA.W / 2, 410, 22, '#c9c2a8', 'center', 600);
};
