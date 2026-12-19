// SELAT API — deterministic screenshot scenes (?shot=cover|hangar|ashfront|
// debrief). Real game state, posed mid-sortie; the same renderers fly them.
'use strict';
SA.applyShot = function (G, name) {
  const season = G.season;
  if (name === 'hangar') {
    season.sortie = 3; season.airframe = 0; season.fuelPlan = 72; season.cargoKg = 500;
    season.refits = ['Ash filters', 'Drop sight', 'Extra tank'];
    season.done = { 0: true, 1: true, 2: true }; season.best = { 0: 'S', 1: 'A', 2: 'A' };
    season.feats = { 'First ring': true, 'Perfect drop': true, 'Gentle pickup': true };
    SA.startSortie(G, true); G.screen = 'hangar';
    G.plane.z = 2600; G.plane.alt = 1050; G.plane.time = 14;
    return true;
  }
  if (name === 'cover') {
    season.sortie = 0; season.airframe = 0; season.fuelPlan = 74; season.cargoKg = 450;
    SA.startSortie(G, true);
    const p = G.plane, ring = G.world.rings[1];
    p.z = ring.z - 680; p.x = ring.x - 190; p.alt = ring.alt + 60;
    p.speed = 118; p.heading = 96; p.roll = 0.34; p.pitch = 0.06;
    p.throttle = 0.78; p.fuel = 74; p.ringsHit = 1; p.time = 23.4; p.vs = 240;
    G.world.rings[0].taken = true;
    p.msg = 'RING 1 / 5 clean through — next ring ahead';
    p.msgT = 9;
    G.screen = 'fly';
    return true;
  }
  if (name === 'ashfront') {
    season.sortie = 8; season.airframe = 2; season.fuelPlan = 66; season.cargoKg = 800;
    season.refits = ['Ash filters', 'Reinforced hull', 'Extra tank', 'Storm wipers'];
    SA.startSortie(G, true);
    const p = G.plane, front = G.fronts[1] || G.fronts[0];
    p.z = front.z - 2350; p.x = -260; p.alt = 980; p.speed = 104;
    p.heading = 84; p.roll = -0.22; p.pitch = 0.02; p.throttle = 0.84;
    p.fuel = 41; p.ringsHit = 2; p.time = 41.7; p.vs = -80;
    G.damage.ENGINE = 68; G.damage.INSTRUMENTS = 74; G.damage['WING L'] = 88;
    G.damage.HULL = 92; G.damage.TAIL = 95; G.damage['WING R'] = 97;
    p.msg = 'ASH FRONT II — PUSH through, or DIVERT to the open flank?';
    p.msgT = 9;
    G.screen = 'fly';
    return true;
  }
  if (name === 'debrief') {
    season.sortie = 4; season.airframe = 1; season.fuelPlan = 70; season.cargoKg = 350;
    season.refits = ['Ash filters', 'Wing fences', 'Drop sight', 'Extra tank'];
    season.feats = { 'First ring': true, 'Five-ring sortie': true, 'Crosswind crab': true,
      'S-grade landing': true, 'Ash front crossed': true, 'Perfect drop': true };
    season.log = [
      '1. First Light over Tumbak — grade S, 5/5 rings, fuel 38%',
      '2. Rice for Karang Api — grade A, drop 42 m off raft',
      '3. Medevac at Pulau Senja — grade A, stretcher aboard',
      '4. The Ash Gate — grade B, pushed Front I, engine 71%',
      '5. Crosswind at Brumbun — grade S, crabbed 16 kt home'
    ];
    SA.startSortie(G, true);
    const p = G.plane;
    p.z = G.world.runway.z - 1400; p.alt = 850; p.time = 18.2; p.ringsHit = 4;
    p.fuel = 29; p.dropped = true; p.dropErr = 42; p.cargo = 0;
    p.landed = { grade: 'S', score: 93, word: 'Greased it. The village cheers.',
      touch: { sink: 150, speed: 74, roll: 0.03, onRunway: true, onWater: false } };
    G.damage.ENGINE = 86; G.damage['WING L'] = 94; G.damage.HULL = 90;
    G.refitChoices = ['Heated pitot', 'Flare rack', 'Gyroscopic compass'];
    G.screen = 'debrief';
    return true;
  }
  return false;
};
