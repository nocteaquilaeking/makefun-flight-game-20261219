// SELAT API — six-part damage, the fuel planner, and graded landings.
// Damage is never cosmetic: each part bends how the seaplane flies.
'use strict';
SA.PARTS = ['ENGINE', 'WING L', 'WING R', 'TAIL', 'HULL', 'INSTRUMENTS'];
SA.newDamage = function () {
  const d = {}; for (const p of SA.PARTS) d[p] = 100; return d;
};
SA.hurt = function (dmg, part, amount, season) {
  let a = amount;
  if (part === 'ENGINE' && SA.refitBonus(season, 'Ash filters')) a *= 0.45;
  if (part === 'HULL' && SA.refitBonus(season, 'Reinforced hull')) a *= 0.5;
  if (part === 'INSTRUMENTS' && SA.refitBonus(season, 'Sealed magnetos')) a *= 0.5;
  dmg[part] = SA.clamp(dmg[part] - a, 0, 100);
};
SA.damageEffects = function (dmg) {
  return {
    power: 0.45 + 0.55 * (dmg.ENGINE / 100),
    rollBias: (dmg['WING R'] - dmg['WING L']) / 100 * 0.35,
    yawWobble: (100 - dmg.TAIL) / 100 * 0.5,
    gaugeFlicker: (100 - dmg.INSTRUMENTS) / 100,
    hullDrag: (100 - dmg.HULL) / 100 * 0.25
  };
};
// Fuel planner: before takeoff the pilot trades fuel against cargo. The plan
// shows range, reserve at the far field, and whether the divert is reachable.
SA.fuelPlan = function (season, sortie) {
  const frame = SA.AIRFRAMES[season.airframe];
  const litres = Math.round(frame.fuel * season.fuelPlan / 100 * 4);
  const burnPerKm = 22 / frame.speed * (1 + season.cargoKg / 2600);
  const rangeKm = litres / burnPerKm;
  const legKm = sortie.dist / 1000;
  const reserve = Math.round((rangeKm - legKm) / rangeKm * 100);
  return {
    litres, rangeKm: Math.round(rangeKm * 10) / 10, legKm: Math.round(legKm * 10) / 10,
    reserve, divertOk: rangeKm > legKm * 1.28,
    verdict: reserve < 0 ? 'WILL NOT REACH — add fuel or shed cargo'
      : reserve < 15 ? 'Tight. No divert if a front closes the field.'
      : reserve < 35 ? 'Sound plan. Divert reachable with care.'
      : 'Generous. Heavy, but every option stays open.'
  };
};
// Graded landings: touchdown sink, alignment, speed and place decide S/A/B/C.
SA.gradeLanding = function (touch) {
  let score = 100;
  score -= Math.max(0, touch.sink - 220) / 14;        // fpm over a gentle 220
  score -= Math.abs(touch.roll) * 80;
  score -= Math.max(0, touch.speed - 84) * 0.7;       // knots over approach
  if (!touch.onRunway && !touch.onWater) score -= 45;
  if (touch.onWater) score -= 6;                      // hulls forgive, strips reward
  score = SA.clamp(Math.round(score), 0, 100);
  const grade = score >= 88 ? 'S' : score >= 72 ? 'A' : score >= 52 ? 'B' : 'C';
  const word = { S: 'Greased it. The village cheers.', A: 'Firm, proud, professional.',
                 B: 'Arrived. The hull felt that one.', C: 'Walked away. Log it honestly.' }[grade];
  return { score, grade, word };
};
