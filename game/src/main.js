// SELAT API — main loop and screen state machine: hangar → fly → debrief.
'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
function fitCanvas() {
  const scale = Math.min(window.innerWidth / SA.W, window.innerHeight / SA.H);
  canvas.style.width = Math.floor(SA.W * scale) + 'px';
  canvas.style.height = Math.floor(SA.H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas); fitCanvas();

const G = window.G = {
  season: SA.newSeason(), screen: 'hangar', world: null, fronts: [],
  plane: null, damage: SA.newDamage(), clickZones: [], assist: false,
  refitChoices: [], paused: false, shot: null
};
SA.startSortie = function (G, keepScreen) {
  G.world = SA.buildWorld(G.season.sortie);
  G.fronts = SA.buildFronts(G.world);
  G.damage = SA.newDamage();
  G.plane = SA.newPlane(G.season);
  G.assist = false; G.paused = false; G.refitChoices = [];
  if (!keepScreen) G.screen = 'fly';
};
SA.finishSortie = function (G) {
  const p = G.plane, s = G.world.sortie, idx = G.season.sortie;
  G.season.done[idx] = true;
  const prev = G.season.best[idx];
  if (!prev || 'SABC'.indexOf(p.landed.grade) < 'SABC'.indexOf(prev)) G.season.best[idx] = p.landed.grade;
  G.season.log.push((idx + 1) + '. ' + s.name + ' — grade ' + p.landed.grade +
    ', ' + p.ringsHit + '/' + s.rings + ' rings, fuel ' + Math.round(p.fuel) + '%');
  if (Object.keys(G.season.done).length >= 12) SA.award(G.season, '12 sorties flown');
  if (SA.PARTS.every(k => G.damage[k] > 96)) SA.award(G.season, 'No damage sortie');
  const pool = SA.REFITS.filter(r => G.season.refits.indexOf(r) < 0);
  const rnd = SA.rng(Date.now() % 100000 + idx * 131);
  G.refitChoices = [];
  while (G.refitChoices.length < Math.min(3, pool.length)) {
    const pick = pool[Math.floor(rnd() * pool.length)];
    if (G.refitChoices.indexOf(pick) < 0) G.refitChoices.push(pick);
  }
  G.screen = 'debrief';
};
SA.onAction = function (G, act) {
  const [kind, arg] = act.split(':');
  if (kind === 'airframe') { G.season.airframe = +arg; SA.startSortie(G, true); G.screen = 'hangar'; }
  else if (kind === 'sortie') { G.season.sortie = +arg; SA.startSortie(G, true); G.screen = 'hangar'; }
  else if (kind === 'fuel') G.season.fuelPlan = SA.clamp(G.season.fuelPlan + (arg === '+' ? 5 : -5), 25, 100);
  else if (kind === 'cargo') G.season.cargoKg = SA.clamp(G.season.cargoKg + (arg === '+' ? 100 : -100), 0,
    SA.AIRFRAMES[G.season.airframe].cargo);
  else if (kind === 'fly') { SA.audio.start(); SA.startSortie(G); }
  else if (kind === 'refit') {
    const r = G.refitChoices[+arg];
    if (r && G.season.refits.indexOf(r) < 0) G.season.refits.push(r);
    G.refitChoices = [];
    G.season.sortie = Math.min(11, G.season.sortie + 1);
    SA.startSortie(G, true); G.screen = 'hangar';
  }
};
SA.onKey = function (G, k) {
  if (G.screen === 'hangar') {
    if (k === 'enter') { SA.audio.start(); SA.startSortie(G); }
    else if (k >= '1' && k <= '4') SA.onAction(G, 'airframe:' + (+k - 1));
    else if (k === 'arrowdown') SA.onAction(G, 'sortie:' + Math.min(11, G.season.sortie + 1));
    else if (k === 'arrowup') SA.onAction(G, 'sortie:' + Math.max(0, G.season.sortie - 1));
  } else if (G.screen === 'fly') {
    if (k === 'p' || k === 'escape') G.paused = !G.paused;
    else if (k === 'r') SA.startSortie(G);
    else if (k === 'h') { SA.startSortie(G, true); G.screen = 'hangar'; }
    else if (k === 'g') { G.assist = !G.assist; G.plane.msg = G.assist ? 'ASSIST ON — gentle hands on the yoke' : 'ASSIST OFF — she is all yours'; G.plane.msgT = 2; }
  } else if (G.screen === 'debrief') {
    if (k >= '1' && k <= '3' && G.refitChoices.length) SA.onAction(G, 'refit:' + (+k - 1));
    else if (k === 'enter' || k === 'h') { SA.startSortie(G, true); G.screen = 'hangar'; }
    else if (k === 'n') {
      G.season.sortie = Math.min(11, G.season.sortie + 1);
      SA.startSortie(G, true); G.screen = 'hangar';
    }
  }
};

SA.startSortie(G, true);
G.screen = 'hangar';
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName && SA.applyShot(G, shotName)) G.shot = shotName;
SA.input.attach(canvas, G);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  G.clickZones = [];
  if (G.screen === 'fly' && !G.paused && !G.shot) {
    const input = SA.input.read(dt);
    const result = SA.stepPlane(G, input, dt);
    SA.audio.update(G.plane);
    if (result === 'landed') SA.finishSortie(G);
  } else if (G.screen === 'fly' && G.shot) {
    G.plane.prop += dt * 30; // prop spins, scene stays posed
  }
  if (G.screen === 'hangar') {
    SA.drawHangar(ctx, G);
  } else if (G.screen === 'debrief') {
    SA.drawDebrief(ctx, G);
  } else {
    SA.drawWorld(ctx, G);
    // chase view: she fills the lower centre, banking into the turn
    const px = SA.W / 2 - G.plane.roll * 90;
    const py = SA.H * 0.60 - G.plane.pitch * 70;
    // water shadow under the hull
    ctx.save();
    ctx.beginPath(); ctx.ellipse(px, Math.min(SA.H - 150, py + 190), 240, 26, 0, 0, 7);
    ctx.fillStyle = 'rgba(4,20,36,0.35)'; ctx.fill(); ctx.restore();
    SA.drawSeaplane(ctx, G, px, py, 0.84);
    SA.drawHUD(ctx, G);
    if (G.paused) SA.drawPaused(ctx, G);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
