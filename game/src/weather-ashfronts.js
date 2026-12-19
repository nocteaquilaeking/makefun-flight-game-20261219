// SELAT API — three named ash fronts. A front is a wall across the strait:
// push through it and take turbulence + ash damage, or divert around its
// open flank and pay in fuel and time. The choice is the mission.
'use strict';
SA.FRONTS = [
  { name: 'Ash Front I — "The Gate"',   col: '#5a4a63' },
  { name: 'Ash Front II — "The Wall"',  col: '#463a52' },
  { name: 'Ash Front III — "Ember Rain"', col: '#382e44' }
];
SA.buildFronts = function (world) {
  const n = world.sortie.ash, fronts = [];
  for (let i = 0; i < n; i++) {
    fronts.push({
      idx: i, name: SA.FRONTS[i].name,
      z: world.sortie.dist * (0.34 + i * 0.2),
      gapX: (i % 2 ? 1 : -1) * 950, // the open flank, off to one side
      halfWidth: 1050, depth: 700, decided: '', warned: false
    });
  }
  return fronts;
};
// Returns 'inside' | 'gap' | 'clear' for the aircraft right now.
SA.frontState = function (fronts, plane) {
  for (const f of fronts) {
    if (Math.abs(plane.z - f.z) < f.depth / 2) {
      return Math.abs(plane.x - f.gapX) < 330 ? 'gap' : 'inside';
    }
  }
  return 'clear';
};
SA.nearestFront = function (fronts, plane) {
  let best = null;
  for (const f of fronts) if (f.z > plane.z - 400 && (!best || f.z < best.z)) best = f;
  return best;
};
