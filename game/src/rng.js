// SELAT API — seeded randomness and small math helpers shared by every system.
'use strict';
const SA = window.SA = {};
SA.W = 1280; SA.H = 720;
SA.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
SA.lerp = (a, b, t) => a + (b - a) * t;
SA.sign = v => v < 0 ? -1 : 1;
// mulberry32: tiny deterministic generator so a sortie's islands, rings and
// ash fronts are identical for every pilot who flies it.
SA.rng = function (seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
SA.hash = function (n) { // stable 0..1 from an integer, for waves and stars
  let x = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B);
  x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};
SA.fmt = (n, w) => String(Math.round(n)).padStart(w || 0, '0');
// The one art voice: ember sky, deep strait teal, cream instruments, signal gold.
SA.PAL = {
  ink: '#10142e', panel: 'rgba(13,17,40,0.88)', panelEdge: '#ffb454',
  cream: '#fff3d6', dim: '#c9c2a8', gold: '#ffb454', ember: '#ff6b35',
  ring: '#53f5d2', warn: '#ff4757', good: '#7bed6a', sea: '#0e4d64',
  seaDeep: '#07304a', land: '#2e5d4b', landDark: '#173d33', ash: '#3a3348'
};
SA.roundRect = function (c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
};
SA.panel = function (c, x, y, w, h, title) {
  c.save();
  SA.roundRect(c, x, y, w, h, 14);
  c.fillStyle = SA.PAL.panel; c.fill();
  c.lineWidth = 2; c.strokeStyle = 'rgba(255,180,84,0.75)'; c.stroke();
  if (title) {
    c.fillStyle = SA.PAL.gold; c.font = '700 17px system-ui, sans-serif';
    c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(title, x + 16, y + 10);
  }
  c.restore();
};
SA.text = function (c, s, x, y, size, color, align, weight) {
  c.save();
  c.fillStyle = color || SA.PAL.cream;
  c.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif';
  c.textAlign = align || 'left'; c.textBaseline = 'top';
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
  c.fillText(s, x, y);
  c.restore();
};
