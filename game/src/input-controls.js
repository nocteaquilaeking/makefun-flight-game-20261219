// SELAT API — keyboard and mouse. Keys bank/pitch/throttle; moving the mouse
// over the strait steers gently toward the pointer; clicks hit menu zones.
'use strict';
SA.input = {
  keys: {}, mouseX: 0.5, mouseY: 0.5, mouseActive: 0, dropQueued: false,
  attach(canvas, G) {
    window.addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (k === ' ') this.dropQueued = true;
      SA.onKey(G, k);
    });
    window.addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; });
    canvas.addEventListener('mousemove', e => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) / r.width;
      this.mouseY = (e.clientY - r.top) / r.height;
      this.mouseActive = 2.5; // seconds of mouse steering after last move
    });
    canvas.addEventListener('click', e => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * SA.W;
      const y = (e.clientY - r.top) / r.height * SA.H;
      SA.audio.start();
      for (const z of G.clickZones) {
        if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { SA.onAction(G, z.act); return; }
      }
    });
  },
  read(dt) {
    const k = this.keys;
    let roll = (k['arrowright'] || k['d'] ? 1 : 0) - (k['arrowleft'] || k['a'] ? 1 : 0);
    let pitch = (k['arrowup'] ? 1 : 0) - (k['arrowdown'] ? 1 : 0);
    if (this.mouseActive > 0 && roll === 0 && pitch === 0) {
      roll = SA.clamp((this.mouseX - 0.5) * 2.4, -1, 1);
      pitch = SA.clamp((0.46 - this.mouseY) * 2.2, -1, 1);
      if (Math.abs(roll) < 0.08) roll = 0;
      if (Math.abs(pitch) < 0.08) pitch = 0;
    }
    this.mouseActive = Math.max(0, this.mouseActive - dt);
    const throttleDelta = (k['w'] || k['shift'] ? 1 : 0) - (k['s'] || k['control'] ? 1 : 0);
    const drop = this.dropQueued; this.dropQueued = false;
    return { roll, pitch, throttleDelta, drop };
  }
};
