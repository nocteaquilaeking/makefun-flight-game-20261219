// SELAT API — flight model: throttle, pitch, roll, stall, crosswind drift,
// fuel burn, ring/drop/pickup detection and touchdown. Generous on purpose:
// a relief pilot should finish the sortie and be graded, not gated.
'use strict';
SA.newPlane = function (season) {
  const frame = SA.AIRFRAMES[season.airframe];
  return {
    x: 0, z: 0, alt: 900, speed: 96 * frame.speed, vs: 0,
    heading: 90, roll: 0, pitch: 0, throttle: 0.72,
    fuel: season.fuelPlan, cargo: season.cargoKg, dropped: false,
    picked: false, ringsHit: 0, stalled: false, landed: null,
    prop: 0, time: 0, assist: false, msg: '', msgT: 0
  };
};
// input: {pitch -1..1 (up +), roll -1..1, throttleDelta, drop}
SA.stepPlane = function (G, input, dt) {
  const p = G.plane, frame = SA.AIRFRAMES[G.season.airframe];
  const fx = SA.damageEffects(G.damage);
  const front = SA.frontState(G.fronts, p);
  p.time += dt; p.prop += dt * (6 + p.throttle * 40);
  p.msgT = Math.max(0, p.msgT - dt);

  if (G.assist) { // G: gentle autopilot toward the next objective
    const t = SA.nextObjective(G);
    if (t) {
      input.roll = SA.clamp((t.x - p.x) / 500, -0.7, 0.7);
      input.pitch = SA.clamp((t.alt - p.alt) / 500, -0.6, 0.6);
    }
  }
  p.throttle = SA.clamp(p.throttle + input.throttleDelta * dt * 0.55, 0, 1);
  const turnAuthority = frame.turn * SA.clamp(p.speed / 90, 0.35, 1.2);
  p.roll = SA.lerp(p.roll, input.roll * 0.85 + fx.rollBias, Math.min(1, dt * 3.2));
  p.pitch = SA.lerp(p.pitch, input.pitch * 0.5, Math.min(1, dt * 2.6));
  p.heading = (p.heading + p.roll * 26 * turnAuthority * dt + 360) % 360;

  const weight = 1 + p.cargo / 2400 + G.season.fuelPlan / 420;
  const thrust = p.throttle * 150 * frame.speed * fx.power;
  const drag = p.speed * (0.62 + fx.hullDrag) + Math.max(0, p.pitch) * 55;
  p.speed = SA.clamp(p.speed + (thrust - drag) / weight * dt * 1.6, 0, 210 * frame.speed);

  const stallSpeed = 52 * Math.sqrt(weight);
  p.stalled = p.speed < stallSpeed && p.alt > 30;
  if (p.stalled) { SA.award(G.season, 'Stall recovered'); }
  p.vs = p.pitch * 1500 * SA.clamp(p.speed / 100, 0.3, 1.3) - (p.stalled ? 1500 : 0)
       + (front === 'inside' ? Math.sin(p.time * 7) * 520 : 0);
  p.alt += p.vs * dt / 60;

  const wind = G.world.sortie.wind; // crosswind pushes the hull sideways
  const lateral = Math.sin(p.roll) * p.speed * 0.85 + wind * 0.55
                + Math.sin(p.time * 2.1) * fx.yawWobble * 22;
  p.x = SA.clamp(p.x + lateral * dt * 2.4, -2400, 2400);
  p.z += p.speed * 0.514 * dt * 3.1; // knots to a strait that fits a sortie

  const burn = (0.32 + p.throttle * 1.5) * dt * (SA.refitBonus(G.season, 'Extra tank') ? 0.82 : 1);
  p.fuel = Math.max(0, p.fuel - burn * 0.85);
  if (p.fuel <= 0) p.throttle = Math.max(0, p.throttle - dt * 0.4);

  if (front === 'inside') { // ash eats the engine and blinds instruments
    SA.hurt(G.damage, 'ENGINE', dt * 1.5, G.season);
    SA.hurt(G.damage, 'INSTRUMENTS', dt * 1.1, G.season);
    SA.award(G.season, 'Ash front crossed');
    if (p.msgT <= 0) { p.msg = 'IN THE ASH — engine and gauges suffering'; p.msgT = 2.4; }
  } else if (front === 'gap') {
    SA.award(G.season, 'Diverted and lived');
    if (p.msgT <= 0) { p.msg = 'Through the open flank — divert paid off'; p.msgT = 2.4; }
  }

  for (const r of G.world.rings) {
    if (r.taken || r.missed) continue;
    if (Math.abs(p.z - r.z) < 90) {
      if (Math.abs(p.x - r.x) < r.r && Math.abs(p.alt - r.alt) < 210) {
        r.taken = true; p.ringsHit++;
        SA.award(G.season, 'First ring');
        if (p.ringsHit >= 5) SA.award(G.season, 'Five-ring sortie');
        p.msg = 'RING ' + p.ringsHit + ' / ' + G.world.rings.length + ' — clean through';
        p.msgT = 2.2; SA.audio.chime();
      } else if (p.z > r.z + 60) {
        r.missed = true; p.msg = 'Ring missed — the strait keeps moving'; p.msgT = 2;
      }
    }
  }
  if (input.drop && !p.dropped && p.cargo > 0) {
    p.dropped = true;
    const dz = G.world.dropZone;
    const err = Math.hypot(p.x - dz.x, (p.z - dz.z) / 3);
    p.dropErr = Math.round(err);
    if (err < dz.r) { SA.award(G.season, 'Perfect drop'); p.msg = 'CARGO ON THE RAFT — perfect drop'; }
    else p.msg = 'Cargo away, ' + p.dropErr + ' m off the raft';
    p.msgT = 3; p.cargo = 0; SA.audio.thunk();
  }
  const pk = G.world.pickup;
  if (!p.picked && Math.abs(p.z - pk.z) < 160 && Math.abs(p.x - pk.x) < 220
      && p.alt < 260 && p.speed < 105) {
    p.picked = true; SA.award(G.season, 'Gentle pickup');
    p.msg = 'STRETCHER ABOARD — gentle hands, pilot'; p.msgT = 3; SA.audio.chime();
  }

  if (p.alt <= 0) { // touchdown: runway strip, open water, or an island
    p.alt = 0;
    const rw = G.world.runway;
    const onRunway = Math.abs(p.z - rw.z) < rw.len && Math.abs(p.x - rw.x) < 150;
    const nearIsland = G.world.islands.some(i =>
      Math.abs(p.z - i.z) < i.r * 0.7 && Math.abs(p.x - i.x) < i.r * 0.7);
    const touch = {
      sink: Math.abs(p.vs), roll: p.roll, speed: p.speed,
      onRunway, onWater: !onRunway && !nearIsland
    };
    p.landed = SA.gradeLanding(touch);
    p.landed.touch = touch;
    if (touch.sink > 650) { SA.hurt(G.damage, 'HULL', 34, G.season); SA.hurt(G.damage, 'WING L', 16, G.season); }
    if (touch.onWater) SA.award(G.season, 'Water landing');
    if (touch.onRunway) SA.award(G.season, 'Runway landing');
    if (p.landed.grade === 'S') SA.award(G.season, 'S-grade landing');
    if (p.landed.grade === 'A') SA.award(G.season, 'A-grade landing');
    if (p.fuel < 6) SA.award(G.season, 'Fuel on fumes');
    SA.audio.thunk();
    return 'landed';
  }
  if (p.z > G.world.sortie.dist + 2600) { // flew past everything: force a verdict
    p.alt = Math.min(p.alt, 40); p.vs = -420;
  }
  return null;
};
SA.nextObjective = function (G) {
  const p = G.plane, s = G.world.sortie;
  for (const r of G.world.rings) if (!r.taken && !r.missed && r.z > p.z - 100)
    return { x: r.x, alt: r.alt, z: r.z, label: 'NEXT RING' };
  if ((s.goal === 'drop' || s.goal === 'mixed') && !p.dropped && G.world.dropZone.z > p.z)
    return { x: G.world.dropZone.x, alt: 700, z: G.world.dropZone.z, label: 'DROP RAFT' };
  if (s.goal === 'pickup' && !p.picked && G.world.pickup.z > p.z)
    return { x: G.world.pickup.x, alt: 180, z: G.world.pickup.z, label: 'PICKUP BAY' };
  return { x: G.world.runway.x, alt: 320, z: G.world.runway.z, label: 'TUMBAK STRIP' };
};
SA.objectiveText = function (G) {
  const s = G.world.sortie, p = G.plane;
  const rings = 'Rings ' + p.ringsHit + '/' + s.rings;
  if (s.goal === 'drop') return rings + (p.dropped ? ' · cargo delivered' : ' · SPACE drops cargo on the raft');
  if (s.goal === 'pickup') return rings + (p.picked ? ' · stretcher aboard, land her' : ' · skim Senja Bay low + slow');
  if (s.goal === 'ash') return rings + ' · cross the front or take its open flank';
  if (s.goal === 'crosswind') return rings + ' · ' + s.wind + ' kt crosswind — crab into it';
  if (s.goal === 'flare') return rings + ' · follow the gold flare rings home';
  return rings + ' · then land at Tumbak Strip';
};
