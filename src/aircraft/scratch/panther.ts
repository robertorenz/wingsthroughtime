import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, sharp } from './parts';

/**
 * Grumman F9F-5 Panther (1949): 11.58 m span, 11.84 m long. Grumman's first jet:
 * straight wings with tanks on the ends, a mouth in each wing root, the tailplane
 * halfway up the fin, and glossy sea blue from nose to tail.
 */
const POST = 10.9, Y = -0.28, RISE = 0.05, TIP = 5.5;
const NAVY = { c: '#1e3350', r: 0.26, m: 0.1 }, WHITE = '#eceadf', RED = '#b8291f';
const navy = 0x243b5b, deep = 0x1b2f4a, white = 0xeceadf, red = 0xb8291f;
const body = sections([
  oval(0, 0.1, -0.02, -0.22), oval(0.4, 0.32, 0.18, -0.42, -0.12), oval(1.5, 0.52, 0.46, -0.64, -0.08), oval(3.2, 0.64, 0.68, -0.76, -0.04), oval(5.2, 0.7, 0.82, -0.8, 0), oval(7.2, 0.66, 0.8, -0.74, 0.02), oval(8.8, 0.52, 0.72, -0.5, 0.1), oval(9.6, 0.3, 0.66, 0.1, 0.36), oval(POST, 0.12, 0.6, 0.3, 0.45),
]);
const W = cranked([[0.5, 3.75], [1.35, 4.05], [5.4, 4.75], [TIP, 4.8]], [[0.5, 7.0], [1.35, 6.75], [5.4, 6.5], [TIP, 6.5]], 0.4);
const tipY = Y + TIP * RISE;

export const PANTHER: Airframe = {
  key: 'panther', insignia: 'star47', scale: 0.97, offset: V(0, 1.24, -5.0), body, post: POST, metal: [0, 1.0], girth: 1.4, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.11, camber: 0.01, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 3.1, x1: 5.1, chord: 0.42 }, top: { x: 3.7, f: 0.45, r: 0.46 }, under: { x: 3.7, f: 0.45, r: 0.46 }, sheet: 2048,
  }],
  cockpit: { z: 2.75, half: 0.5, width: 0.33, depth: 0.8 },
  canopy: {
    frame: deep, blown: true, frames: [2.12, 2.34],
    keys: [oval(1.6, 0.18, 0.54, 0.34, 0.4, 2.8, 2), oval(2.12, 0.36, 0.98, 0.38, 0.46, 2.5, 2), oval(2.75, 0.42, 1.18, 0.44, 0.54, 2.1, 2), oval(3.5, 0.39, 1.12, 0.52, 0.62, 2, 2), oval(4.6, 0.14, 0.86, 0.66, 0.74, 2, 2)],
  },
  tail: {
    hingeZ: 10.7, y: 1.3, rudderY: 0.75, post: 10.92, thick: 0.08,
    stab: sharp([0.05, 9.75], [2.45, 10.2], [2.55, 10.685], [0.05, 10.685]),
    elev: sharp([0.12, 10.715], [2.55, 10.715], [2.5, 11.1], [0.3, 11.25]),
    fin: sharp([7.2, 0.7], [8.6, 0.98], [9.7, 2.35], [10.0, 2.55], [10.9, 2.55], [10.9, 0.5], [7.2, 0.5]),
    rudder: sharp([10.935, 0.75], [10.935, 2.55], [11.45, 2.45], [11.7, 0.8]),
  },
  side: { z: 6.4, y: 0.05, r: 0.36 },
  retract: { x: 1.5, y: -1.6, z: 5.7, r: 0.34, top: -0.4, door: navy, leg: 0.05, third: { y: -1.66, z: 1.7, r: 0.24, top: -0.5 } },
  muzzles: [V(-0.24, -0.34, 0.1), V(0.24, -0.34, 0.1)],
  paint: {
    seed: 1949, tape: ['#1e3350', '#1e3350'],
    top: (r) => { r.base(NAVY); r.rect(0.8, -7, 1.3, -4.1, { c: '#16263c', r: 0.7 }); }, under: (r) => r.base(NAVY),
    flank: (r) => {
      r.base(NAVY); panels(r, [2.0, 3.4, 5.0, 7.3, 8.6], [0.36], 'rgba(8,12,20,0.6)');
      r.text('NAVY', 7.9, 0.2, 0.36, WHITE); r.text('116', 1.55, -0.02, 0.36, WHITE);
      r.stain(8.6, 0, 1.0, 0, 0.6, '20,18,16', 0.4);
    },
    metal: (r) => { r.base(NAVY); r.rect(-1, -2, 0.34, 2, { c: '#8d979c', r: 0.3, m: 0.6 }); r.rect(0.34, -2, 0.44, 2, { c: RED }); },
    vert: (r) => { r.base(NAVY); r.text('S', 10.35, 1.85, 0.66, WHITE); r.rect(9, 2.38, 12, 2.7, { c: RED, r: 0.35 }); r.text('F9F-5', 9.75, 1.0, 0.16, WHITE); },
    horiz: (r) => r.base(NAVY),
  },
  low: {
    hull: [[0, 0x8d979c], [0.34, navy], [1.5, deep], [3.2, navy], [5.2, deep], [7.2, navy], [8.8, deep]], wing: [navy, deep], under: navy, tailplane: navy, fin: navy, rudder: [deep],
  },
  fit: (b) => {
    b.rod(0.36, 0.7, 0x5d5a57, 'z', 0, -0.12, 9.25, 0.42); b.rod(0.31, 0.02, 'inside', 'z', 0, -0.12, 9.61); b.glow(0, -0.12, 9.63, 0.23); b.flame(0, -0.12, 9.65, 1.2, 0.2);
    for (const s of [-1, 1] as const) {
      for (const [x, y] of [[0.24, -0.34], [0.12, -0.42]]) b.rod(0.028, 0.3, 'gun', 'z', s * x, y, 0.3);
      b.fairing([oval(3.2, 0.34, -0.06, -0.52, -0.3, 2.6), oval(3.7, 0.42, 0.0, -0.56, -0.28, 2.6), oval(5.4, 0.3, -0.04, -0.46, -0.26, 2.4), oval(6.6, 0.08, -0.16, -0.36)], navy, s * 0.86); // wing-root intake
      b.fairing([oval(3.17, 0.28, -0.1, -0.47, -0.3, 2.6), oval(3.21, 0.28, -0.1, -0.47, -0.3, 2.6)], 'inside', s * 0.86); b.box(0.04, 0.42, 0.3, navy, s * 0.6, -0.29, 3.24);
      b.on(s);
      b.fairing([ring(3.1, 0.03, tipY), ring(3.7, 0.21, tipY), ring(4.7, 0.29, tipY), ring(6.0, 0.27, tipY), ring(7.2, 0.12, tipY), ring(7.6, 0.03, tipY)], navy, s * (TIP - 0.02)); // tip tanks, which stayed on for good
      b.box(0.5, 0.02, 0.4, navy, s * TIP, tipY, 7.15); b.blob(0.05, 0.05, 0.1, s < 0 ? red : 0x2f8f56, s * (TIP + 0.27), tipY, 4.6);
      for (const x of [1.9, 2.4, 2.9]) { // rockets on stub rails
        const p = b.at(0, s, x, 0.3, false); b.box(0.04, 0.12, 0.3, deep, p.x, p.y - 0.05, p.z); b.rod(0.055, 1.3, white, 'z', p.x, p.y - 0.16, p.z); b.blob(0.06, 0.06, 0.18, deep, p.x, p.y - 0.16, p.z - 0.65); b.box(0.26, 0.012, 0.2, white, p.x, p.y - 0.16, p.z + 0.55); b.box(0.012, 0.26, 0.2, white, p.x, p.y - 0.16, p.z + 0.55);
      }
      b.on(0);
    }
    b.strut(V(0, -0.02, 9.9), V(0, -0.08, 10.8), 0.03, 'steel'); // arrester hook
    b.strut(V(0, 0.8, 5.3), V(0, 1.1, 5.4), 0.02, navy, 2);
  },
};
