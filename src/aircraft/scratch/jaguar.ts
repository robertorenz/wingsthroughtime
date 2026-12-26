import { camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, ring, sharp } from './parts';

/**
 * SEPECAT Jaguar GR.1 (1973): 8.69 m span, 16.83 m long. Made by Britain and France
 * together: small high wings, very long legs for rough strips, a chisel for a nose, and
 * missiles carried where nobody else put them, on top of the wing.
 */
const POST = 13.7, Y = 0.6, TIP = 4.345, ENG = 0.42;
const GREY = '#66727b', GREEN = '#4c5b45', INK = '#1d2124', WHITE = '#e6e8e4', BLUE = '#2b4b86', RED = '#a8301f';
const grey = 0x707d86, green = 0x56664e, black = 0x26292b;
const body = sections([
  oval(0, 0.05, -0.1, -0.26, -0.2), oval(0.7, 0.26, 0.14, -0.46, -0.18, 2.3), oval(1.8, 0.42, 0.44, -0.64, -0.1, 2.4), oval(3.2, 0.5, 0.7, -0.74, -0.04, 2.5), oval(4.8, 0.62, 0.84, -0.78, 0, 2.8), oval(6.4, 0.82, 0.88, -0.8, 0.02, 3.2), oval(9.4, 0.8, 0.84, -0.76, 0.02, 3), oval(11.4, 0.62, 0.74, -0.52, 0.12, 2.6), oval(POST, 0.34, 0.62, -0.06, 0.28),
]);
const W = cranked([[0.6, 6.4], [2.9, 8.45], [2.96, 8.2], [4.2, 9.35], [TIP, 9.7]], [[0.6, 9.9], [4.2, 10.45], [TIP, 10.45]], 0.36);

export const JAGUAR: Airframe = {
  key: 'jaguar', insignia: 'rafB', scale: 0.84, offset: V(0, 1.2, -7.4), body, post: POST, metal: [0, 1.5], girth: 1.7, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: -0.05, thick: 0.06, camber: 0.004, spars: [0.2, 0.7], taut: true,
    aileron: { x0: 2.3, x1: 4.05, chord: 0.36 }, top: { x: 3.4, f: 0.5, r: 0.32 }, under: { x: 3.4, f: 0.5, r: 0.32 }, sheet: 2048,
  }],
  cockpit: { z: 3.0, half: 0.52, width: 0.33, depth: 0.85 },
  canopy: {
    frame: grey, blown: true, frames: [2.36, 2.54],
    keys: [oval(1.75, 0.17, 0.5, 0.34, 0.4, 2.7, 2), oval(2.36, 0.36, 1.0, 0.44, 0.56, 2.4, 2), oval(3.05, 0.41, 1.22, 0.54, 0.68, 2.1, 2), oval(3.8, 0.37, 1.18, 0.64, 0.76, 2, 2), oval(5.0, 0.13, 0.96, 0.76, 0.84, 2, 2)],
  },
  tail: {
    hingeZ: 14.35, y: 0.42, rudderY: 0.75, post: 13.55, rake: 0.42, droop: 0.17, thick: 0.08,
    elev: sharp([0.12, 13.1], [2.2, 14.65], [2.27, 15.2], [1.9, 15.25], [0.12, 14.9]),
    fin: sharp([9.4, 0.76], [10.9, 1.05], [13.2, 3.1], [14.75, 3.1], [13.55, 0.74], [13.5, 0.4], [9.4, 0.4]),
    rudder: sharp([13.6, 0.78], [14.55, 2.7], [15.1, 2.7], [14.6, 0.78]),
  },
  side: { z: 5.3, y: -0.02, r: 0.27 },
  retract: { x: 1.15, y: -1.62, z: 8.3, r: 0.3, top: -0.3, door: grey, leg: 0.07, third: { y: -1.68, z: 3.2, r: 0.28, top: -0.55 }, more: [{ x: 1.15, y: -1.62, z: 8.95, r: 0.3, top: -0.3 }] },
  muzzles: [V(-0.5, -0.66, 5.2), V(0.5, -0.66, 5.2)],
  paint: {
    seed: 1973, tape: [GREY, GREY],
    top: (r) => camo(r, [GREY, GREEN], 1.9, 0.8, 2), under: (r) => camo(r, [GREY, GREEN], 1.9, 0.8, 2), // the same colours below as above, as they fly so low
    flank: (r) => {
      camo(r, [GREY, GREEN], 1.9, 0.8, 2); panels(r, [2.3, 4.2, 5.9, 7.6, 9.6, 11.4], [-0.32, 0.38]);
      for (let i = 0; i < 5; i++) r.fill((c) => { c.moveTo(4.72 + i * 0.13, 0.12); c.lineTo(4.85 + i * 0.13, 0.12); c.lineTo(4.78 + i * 0.13, -0.14); c.lineTo(4.65 + i * 0.13, -0.14); }, { c: i % 2 ? WHITE : BLUE });
      r.text('XZ', 10.1, 0.14, 0.32, INK);
    },
    metal: (r) => { camo(r, [GREY, GREEN], 1.9, 0.8, 2); r.rect(-1, -2, 0.55, 2, { c: INK, r: 0.35, m: 0.2 }); panels(r, [1.44], []); },
    vert: (r) => { camo(r, [GREY, GREEN], 1.6, 0.7, 2); [BLUE, RED].forEach((c, i) => r.rect(12.05 + i * 0.26, 1.3, 12.31 + i * 0.26, 1.7, { c })); r.text('EA', 13.2, 2.3, 0.4, WHITE); r.rect(12, 2.86, 15.5, 3.2, { c: INK }); },
    horiz: (r) => camo(r, [GREY, GREEN], 1.6, 0.7, 2),
  },
  low: {
    hull: [[0, black], [0.55, grey], [1.8, green], [3.2, grey], [4.8, green], [6.4, grey], [8.0, green], [9.4, grey], [11.4, green]],
    wing: [grey, green], under: grey, tailplane: green, fin: grey, rudder: [green],
  },
  fit: (b) => {
    b.rod(0.025, 1.1, 'steel', 'z', 0, -0.2, -0.5);
    b.facets([[V(0, 0.02, 0.18), V(0.13, 0.06, 0.5), V(0.18, -0.12, 0.46), V(0, -0.14, 0.05)]], 'glass'); // the laser looks out through the chisel
    b.fairing([oval(4.6, 0.2, 1.0, 0.7), oval(6.4, 0.24, 1.02, 0.7), oval(10, 0.1, 0.92, 0.6)], grey);
    for (const s of [-1, 1] as const) {
      b.fairing([oval(4.95, 0.2, 0.5, -0.42, 0.04, 5), oval(5.7, 0.25, 0.54, -0.5, 0.02, 5), oval(7.4, 0.12, 0.44, -0.46, 0, 4)], green, s * 0.76); b.box(0.32, 0.78, 0.03, 'inside', s * 0.76, 0.04, 4.94);
      b.rod(0.035, 0.7, 'gun', 'z', s * 0.5, -0.68, 5.5);
      nozzle(b, s * ENG, -0.32, 11.5, 0.75, 0.33, 0.27, 2.0);
      b.facets([[V(0.45, -0.6, 10.2), V(0.62, -1.02, 10.7), V(0.62, -1.02, 11.5), V(0.45, -0.55, 11.7)]], green); b.facets([[V(0.47, -0.55, 11.7), V(0.64, -1.02, 11.5), V(0.64, -1.02, 10.7), V(0.47, -0.6, 10.2)]], green); // ventral fins
      b.on(s);
      const up = b.at(0, s, 2.75, 0.4, true); b.box(0.06, 0.28, 0.9, grey, up.x, up.y + 0.12, up.z); missile(b, up.x, up.y + 0.34, up.z - 1.5, 2.9, 0.065); // over the wing
      const p = b.at(0, s, 1.75, 0.35, false); b.box(0.07, 0.24, 1.2, grey, p.x, p.y - 0.1, p.z); b.fairing([ring(p.z - 2.2, 0.04, p.y - 0.5), ring(p.z - 1.2, 0.27, p.y - 0.5), ring(p.z + 0.9, 0.28, p.y - 0.5), ring(p.z + 2.3, 0.05, p.y - 0.5)], green, p.x);
      const q = b.at(0, s, 3.3, 0.4, false); b.box(0.06, 0.2, 0.7, grey, q.x, q.y - 0.08, q.z); b.fairing([ring(q.z - 1.0, 0.03, q.y - 0.36), ring(q.z - 0.5, 0.17, q.y - 0.36), ring(q.z + 0.4, 0.17, q.y - 0.36), ring(q.z + 1.0, 0.05, q.y - 0.36)], 0x4a5140, q.x); b.box(0.42, 0.02, 0.26, 0x4a5140, q.x, q.y - 0.36, q.z + 0.85); b.box(0.02, 0.42, 0.26, 0x4a5140, q.x, q.y - 0.36, q.z + 0.85);
      const e = b.at(0, s, 4.25, 0.2, true); b.blob(0.04, 0.03, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, e.x, e.y, e.z);
      b.on(0);
    }
  },
};
