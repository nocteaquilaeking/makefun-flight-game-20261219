// SELAT API — the ash-strait archipelago: islands, the volcano, fields, rings.
// A route is built once per sortie from its seed; positions are metres along
// the strait (z), metres across it (x), and feet of altitude for rings.
'use strict';
SA.buildWorld = function (sortieIdx) {
  const s = SA.SORTIES[sortieIdx];
  const rnd = SA.rng(20261219 + sortieIdx * 7919);
  const islands = [];
  for (let i = 0; i < 26; i++) {
    islands.push({
      z: 500 + i * (s.dist / 24) + rnd() * 500,
      x: (rnd() - 0.5) * 2600 + (i % 2 ? 700 : -700),
      r: 260 + rnd() * 620, h: 40 + rnd() * 190,
      village: rnd() > 0.45, palms: 3 + Math.floor(rnd() * 7)
    });
  }
  const rings = [];
  for (let i = 0; i < s.rings; i++) {
    rings.push({
      z: 1100 + (i + 1) * ((s.dist - 2200) / (s.rings + 0.5)),
      x: Math.sin(i * 1.7 + sortieIdx) * 420 + (rnd() - 0.5) * 180,
      alt: 650 + Math.sin(i * 2.3) * 320 + rnd() * 160,
      r: 150, taken: false, missed: false
    });
  }
  return {
    sortie: s, islands, rings,
    volcano: { z: s.dist * 0.62, x: -1150, h: 1500, r: 1500 },
    runway: { z: s.dist, x: 0, len: 900, name: 'Tumbak Strip' },
    dropZone: { z: s.dist * 0.55, x: 260, r: 190, name: 'Lit raft' },
    pickup: { z: s.dist * 0.5, x: -240, name: 'Senja Bay' },
    divert: { z: s.dist * 0.78, x: 1500, name: 'Brumbun divert field' },
    night: s.goal === 'flare'
  };
};
// Perspective projection from the chase camera. dz is metres ahead of the
// aircraft; the returned scale shrinks distant things toward the horizon.
SA.project = function (cam, x, altFt, z) {
  const dz = z - cam.z;
  if (dz < 12) return null;
  const f = 900;
  const sc = f / dz;
  const horizon = SA.H * 0.46 + cam.pitch * 260;
  return {
    x: SA.W / 2 + (x - cam.x) * sc * 0.62 - cam.roll * 60,
    y: horizon - (altFt - cam.alt) * sc * 0.16,
    sc, dz
  };
};
SA.groundY = function (cam, z) { // screen y of the sea surface at distance z
  const dz = Math.max(12, z - cam.z);
  const horizon = SA.H * 0.46 + cam.pitch * 260;
  return horizon + (cam.alt * 0.16 * 900) / dz;
};
