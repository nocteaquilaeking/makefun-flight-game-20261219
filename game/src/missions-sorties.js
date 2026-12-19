// SELAT API — the countable season: 12 sorties, 4 airframes, 18 refits, 20 feats.
// Every number in the title is a real table here, flown and chosen in play.
'use strict';
// goal kinds: rings | drop | pickup | ash | crosswind | flare | mixed
SA.SORTIES = [
  { name: 'First Light over Tumbak', goal: 'rings',     rings: 5, dist: 5200, wind: 4,  ash: 0, brief: 'Thread 5 guide rings to the Tumbak strip.' },
  { name: 'Rice for Karang Api',     goal: 'drop',      rings: 3, dist: 6000, wind: 6,  ash: 0, brief: 'Drop rice sacks on the lit raft. SPACE to release.' },
  { name: 'Medevac at Pulau Senja',  goal: 'pickup',    rings: 3, dist: 6400, wind: 7,  ash: 0, brief: 'Skim the bay slow and low to lift the stretcher.' },
  { name: 'The Ash Gate',            goal: 'ash',       rings: 4, dist: 7000, wind: 9,  ash: 1, brief: 'Cross Ash Front I, or divert south and burn fuel.' },
  { name: 'Crosswind at Brumbun',    goal: 'crosswind', rings: 4, dist: 6800, wind: 16, ash: 0, brief: 'Land crabbed into a 16 kt strait crosswind.' },
  { name: 'Lantern Run',             goal: 'flare',     rings: 6, dist: 7200, wind: 6,  ash: 0, brief: 'Night flare rings. Follow the gold, trust gauges.' },
  { name: 'Water for the Slope',     goal: 'drop',      rings: 4, dist: 7600, wind: 10, ash: 1, brief: 'Water bladders for the ash-slope village.' },
  { name: 'Two Bays, One Stretcher', goal: 'pickup',    rings: 5, dist: 8200, wind: 11, ash: 0, brief: 'Pickup, then rings home before the light dies.' },
  { name: 'Front II: Push or Divert',goal: 'ash',       rings: 5, dist: 8600, wind: 13, ash: 2, brief: 'Ash Front II closes Brumbun. Push, or divert.' },
  { name: 'The Long Strait',         goal: 'mixed',     rings: 7, dist: 9800, wind: 12, ash: 1, brief: 'Rings, a drop, and a long fuel-critical leg home.' },
  { name: 'Ember Rain',              goal: 'mixed',     rings: 6, dist: 9200, wind: 15, ash: 2, brief: 'Ember rain on the wing. Keep speed, keep calm.' },
  { name: 'Selat Api Final',         goal: 'mixed',     rings: 8, dist: 11000, wind: 17, ash: 3, brief: 'All three fronts, one seaplane, the whole strait.' }
];
SA.AIRFRAMES = [
  { name: 'Tumbak-9  "PELICAN"',  speed: 1.00, fuel: 100, turn: 1.00, cargo: 600,  col: '#ffb454', note: 'Balanced relief workhorse' },
  { name: 'Karang-4  "SWIFTLET"', speed: 1.22, fuel: 78,  turn: 1.25, cargo: 350,  col: '#53f5d2', note: 'Fast, thirsty, dances in wind' },
  { name: 'Brumbun-12 "BUFFALO"', speed: 0.86, fuel: 140, turn: 0.80, cargo: 1100, col: '#ff8fa3', note: 'Heavy lifter, long legs' },
  { name: 'Senja-2  "LANTERN"',   speed: 1.08, fuel: 92,  turn: 1.12, cargo: 480,  col: '#c3a6ff', note: 'Night-rated, lit like a festival' }
];
SA.REFITS = [
  'Ash filters', 'Reinforced hull', 'Bigger trim tabs', 'Storm wipers', 'Extra tank',
  'Feathering prop', 'Wing fences', 'Heated pitot', 'Cargo rollers', 'Flare rack',
  'Gyroscopic compass', 'Padded stretcher bay', 'Sealed magnetos', 'Rudder spring',
  'Beacon strobes', 'Drop sight', 'Hull step polish', 'Spare magneto'
];
SA.FEATS = [
  'First ring', 'Five-ring sortie', 'S-grade landing', 'A-grade landing', 'Dead-stick arrival',
  'Ash front crossed', 'Diverted and lived', 'Perfect drop', 'Gentle pickup', 'Crosswind crab',
  'Night flare run', 'Fuel on fumes', 'No damage sortie', 'All 4 airframes flown', '12 sorties flown',
  'Stall recovered', 'Water landing', 'Runway landing', 'Cargo master', 'Selat Api legend'
];
// Season state that persists between sorties in one sitting.
SA.newSeason = function () {
  return {
    sortie: 0, airframe: 0, refits: [], feats: {}, log: [],
    fuelPlan: 70, cargoKg: 400, done: {}, best: {}
  };
};
SA.award = function (season, feat) {
  if (SA.FEATS.indexOf(feat) >= 0) season.feats[feat] = true;
};
SA.refitBonus = function (season, name) {
  return season.refits.indexOf(name) >= 0 ? 1 : 0;
};
