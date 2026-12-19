// SELAT API — the seaplane herself from the chase camera, seen from behind
// and above: nose and prop far ahead, high wing across the frame, hull
// widening toward the tail, twin pontoons running fore-and-aft below.
// She banks, pitches, shudders in ash, and throws spray when low.
'use strict';
SA.drawSeaplane = function (c, G, cx, cy, scale, opts) {
  opts = opts || {};
  const p = G.plane, frame = SA.AIRFRAMES[G.season.airframe];
  const roll = opts.roll !== undefined ? opts.roll : p.roll;
  const pitch = opts.pitch !== undefined ? opts.pitch : p.pitch;
  const col = frame.col, dark = '#26304f';
  c.save();
  c.translate(cx, cy + Math.sin(p.time * 2.2) * 3 * scale);
  c.rotate(roll * 0.66);
  c.scale(scale, scale * (1 - Math.abs(pitch) * 0.1));
  if (p.alt < 160 && !opts.still) { // spray off the hull step
    c.fillStyle = 'rgba(220,245,255,0.55)';
    for (let i = 0; i < 26; i++) {
      const sx = (SA.hash(i * 7 + Math.floor(p.time * 14)) - 0.5) * 360;
      c.fillRect(sx, 128 + SA.hash(i) * 30, 24, 3);
    }
  }
  const hull = c.createLinearGradient(-70, 0, 70, 0);
  hull.addColorStop(0, '#c99a63'); hull.addColorStop(0.5, '#fff0d0'); hull.addColorStop(1, '#c99a63');
  // pontoons first (below everything): long floats in perspective
  for (const sx of [-1, 1]) {
    c.strokeStyle = dark; c.lineWidth = 6;
    c.beginPath(); c.moveTo(sx * 42, 30); c.lineTo(sx * 132, 58); c.stroke();
    c.beginPath(); c.moveTo(sx * 170, -52); c.lineTo(sx * 140, 6); c.stroke();
    const pont = c.createLinearGradient(sx * 105, 0, sx * 165, 0);
    pont.addColorStop(0, '#fff0d0'); pont.addColorStop(1, col);
    c.beginPath();
    c.moveTo(sx * 138, -64);                       // bow, far ahead
    c.quadraticCurveTo(sx * 168, 20, sx * 150, 118);
    c.quadraticCurveTo(sx * 136, 140, sx * 122, 116);
    c.quadraticCurveTo(sx * 112, 16, sx * 124, -58);
    c.closePath(); c.fillStyle = pont; c.fill();
    c.strokeStyle = dark; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(38,48,79,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(sx * 131, -52); c.quadraticCurveTo(sx * 140, 30, sx * 137, 116); c.stroke();
  }
  // relief crates slung under the wing until dropped
  if (p.cargo > 0 && !opts.noCargo) for (const sx of [-1, 1]) {
    c.fillStyle = '#8a5a33'; SA.roundRect(c, sx * 205 - 32, -34, 64, 38, 5); c.fill();
    c.strokeStyle = '#5d3c20'; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.moveTo(sx * 205 - 32, -15); c.lineTo(sx * 205 + 32, -15); c.stroke();
    SA.text(c, '✚', sx * 205, -30, 26, '#ffd98a', 'center');
  }
  // high wing across the frame, tips swept slightly back, aileron lines
  const wing = c.createLinearGradient(-350, 0, 350, 0);
  wing.addColorStop(0, col); wing.addColorStop(0.5, '#fff3d6'); wing.addColorStop(1, col);
  c.beginPath();
  c.moveTo(-352, -26); c.quadraticCurveTo(-180, -62, 0, -66);
  c.quadraticCurveTo(180, -62, 352, -26);
  c.lineTo(330, 4); c.quadraticCurveTo(0, -30, -330, 4); c.closePath();
  c.fillStyle = wing; c.fill(); c.strokeStyle = dark; c.lineWidth = 3.6; c.stroke();
  c.strokeStyle = 'rgba(38,48,79,0.5)'; c.lineWidth = 2;
  for (const wx of [-268, -178, 178, 268]) {
    c.beginPath(); c.moveTo(wx, -44 + Math.abs(wx) * 0.045); c.lineTo(wx * 0.97, -6); c.stroke();
  }
  SA.text(c, 'SELAT API', -238, -40, 21, dark, 'center');
  SA.text(c, '✚ RELIEF', 238, -40, 21, dark, 'center');
  // wing struts down to the hull
  c.strokeStyle = dark; c.lineWidth = 5;
  for (const sx of [-1, 1]) {
    c.beginPath(); c.moveTo(sx * 46, 44); c.lineTo(sx * 176, -30); c.stroke();
    c.beginPath(); c.moveTo(sx * 42, 18); c.lineTo(sx * 128, -40); c.stroke();
  }
  // hull: narrow at the nose, boat-wide at the step, tapering to the tail
  c.beginPath();
  c.moveTo(-26, -148);
  c.quadraticCurveTo(-58, -92, -62, -30);
  c.quadraticCurveTo(-64, 40, -40, 96);
  c.quadraticCurveTo(-22, 128, 0, 130);
  c.quadraticCurveTo(22, 128, 40, 96);
  c.quadraticCurveTo(64, 40, 62, -30);
  c.quadraticCurveTo(58, -92, 26, -148);
  c.quadraticCurveTo(0, -160, -26, -148); c.closePath();
  c.fillStyle = hull; c.fill(); c.strokeStyle = dark; c.lineWidth = 3.6; c.stroke();
  // cheatline + lit portholes down both sides
  c.strokeStyle = col; c.lineWidth = 8;
  for (const sx of [-1, 1]) {
    c.beginPath(); c.moveTo(sx * 34, -118);
    c.quadraticCurveTo(sx * 58, -20, sx * 44, 82); c.stroke();
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const py = -78 + i * 40, px = sx * (50 - Math.abs(i - 1.5) * 3);
    c.beginPath(); c.arc(px, py, 8, 0, 7);
    c.fillStyle = '#ffe9a8'; c.shadowColor = '#ffb454'; c.shadowBlur = 12; c.fill(); c.shadowBlur = 0;
    c.strokeStyle = dark; c.lineWidth = 2; c.stroke();
  }
  // cockpit canopy, lit, two heads inside
  c.beginPath();
  c.moveTo(-36, -66); c.quadraticCurveTo(-34, -124, 0, -130);
  c.quadraticCurveTo(34, -124, 36, -66); c.quadraticCurveTo(0, -52, -36, -66); c.closePath();
  const glass = c.createLinearGradient(0, -130, 0, -56);
  glass.addColorStop(0, '#cdefff'); glass.addColorStop(0.55, '#5a86b8'); glass.addColorStop(1, '#ffb454');
  c.fillStyle = glass; c.fill(); c.strokeStyle = dark; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(-14, -92, 11, 0, 7); c.fillStyle = '#2b2440'; c.fill();
  c.beginPath(); c.arc(15, -90, 10, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,243,214,0.85)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, -128); c.lineTo(0, -60); c.stroke();
  // tailplane + tall fin nearest the camera, registration on the fin
  c.fillStyle = col;
  c.beginPath(); c.moveTo(-158, 96); c.lineTo(158, 96); c.lineTo(126, 128); c.lineTo(-126, 128); c.closePath();
  c.fill(); c.strokeStyle = dark; c.lineWidth = 3; c.stroke();
  c.beginPath();
  c.moveTo(-9, 128); c.quadraticCurveTo(-14, 30, 4, 6);
  c.quadraticCurveTo(24, 34, 16, 128); c.closePath();
  c.fillStyle = col; c.fill(); c.stroke();
  SA.text(c, 'SA', 2, 52, 30, dark, 'center');
  SA.text(c, '✚', 2, 86, 26, '#fff3d6', 'center');
  // nose cowling + prop blur far ahead, small in perspective
  c.save(); c.globalAlpha = 0.3;
  c.beginPath(); c.ellipse(0, -156, 92, 76, 0, 0, 7);
  c.fillStyle = '#e8ecff'; c.fill(); c.restore();
  c.save(); c.translate(0, -156); c.rotate(p.prop % (Math.PI * 2));
  c.fillStyle = 'rgba(30,28,48,0.8)';
  for (let i = 0; i < 3; i++) {
    c.save(); c.rotate(i * Math.PI * 2 / 3);
    c.beginPath(); c.ellipse(0, -52, 8, 46, 0, 0, 7); c.fill();
    c.fillStyle = '#ffd166'; c.fillRect(-8, -98, 16, 11); c.restore();
    c.fillStyle = 'rgba(30,28,48,0.8)';
  }
  c.restore();
  c.beginPath(); c.ellipse(0, -152, 27, 22, 0, 0, 7);
  c.fillStyle = dark; c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(0, -154, 9, 0, 7); c.fillStyle = col; c.fill();
  // nav lights + strobes
  const blink = (p.time % 1.1) < 0.14;
  for (const [lx, ly, lc] of [[-352, -20, '#ff4757'], [352, -20, '#2ed573'], [0, 130, '#ffffff']]) {
    c.beginPath(); c.arc(lx, ly, blink ? 10 : 6.5, 0, 7);
    c.fillStyle = lc; c.shadowColor = lc; c.shadowBlur = blink ? 30 : 14; c.fill(); c.shadowBlur = 0;
  }
  if (G.damage.ENGINE < 72) { // ash soot along the spine
    c.fillStyle = 'rgba(40,34,52,0.4)';
    c.beginPath(); c.ellipse(0, -40, 26, 90, 0, 0, 7); c.fill();
  }
  c.restore();
};
