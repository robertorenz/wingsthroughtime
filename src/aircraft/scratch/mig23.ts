import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, sharp } from './parts';

/**
 * Mikoyan-Gurevich MiG-23MF (1970): 13.97 m span with the wings spread, 16.7 m long.
 * The Flogger: swinging wings on the shoulders, intakes like letter boxes stood on
 * end, a fin that begins at the middle of the back, and a keel that folds to land.
 */
const POST = 14.1, IN = 0.92;
const TAN = '#9a865f', GREEN = '#566843', BROWN = '#6f5a42', PALE = '#a9b9c0', RED = '#b22a20', INK = '#2a2d30';
const tan = 0x9d8a63, green = 0x5e704a, brown = 0x786249, pale = 0xa9b9c0, ink = 0x34383b;
const body = sections([
  oval(0, 0.03, 0.0, -0.08), oval(1.2, 0.34, 0.28, -0.42, -0.06), oval(2.6, 0.52, 0.5, -0.64, -0.04), oval(4.2, 0.6, 0.8, -0.72, 0), oval(6.2, 0.66, 0.92, -0.74, 0.04), oval(9.0, 0.74, 0.86, -0.72, 0.04), oval(12.0, 0.72, 0.76, -0.68, 0.03), oval(POST, 0.6, 0.62, -0.58, 0.02),
]);
const duct = sections([oval(4.7, 0.36, 0.52, -0.56, 0, 6), oval(5.4, 0.42, 0.56, -0.62, 0, 4.5), oval(8.0, 0.44, 0.54, -0.6, 0, 3), oval(11.0, 0.24, 0.42, -0.46, 0)]);
const W = cranked([[0.6, 5.4], [1.9, 7.75], [2.2, 8.2], [6.85, 9.55], [6.985, 9.75]], [[0.6, 10.7], [1.95, 10.7], [2.25, 10.2], [6.85, 10.85], [6.985, 10.85]], 0.42);

export const MIG23: Airframe = {
  key: 'mig23', insignia: 'soviet', scale: 0.86, offset: V(0, 1.2, -7.0), body, post: POST, metal: [0, 1.9], girth: 1.55, flex: true, modern: true,
  wings: [{
    ...W, y: 0.5, rise: -0.03, thick: 0.06, camber: 0.006, spars: [0.2, 0.7], taut: true,
    aileron: { x0: 3.0, x1: 6.6, chord: 0.34 }, top: { x: 4.8, f: 0.5, r: 0.44 }, under: { x: 4.8, f: 0.5, r: 0.44 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 4.7, z1: 11.0, x: IN, girth: 1.3 },
  cockpit: { z: 3.45, half: 0.52, width: 0.34, depth: 0.82 },
  canopy: {
    frame: green, frames: [2.86, 3.08, 3.95],
    keys: [oval(2.3, 0.15, 0.52, 0.36, 0.42, 2.5, 2), oval(2.86, 0.35, 0.98, 0.44, 0.52, 2.3, 2), oval(3.45, 0.4, 1.18, 0.52, 0.62, 2.1, 2), oval(4.1, 0.38, 1.16, 0.62, 0.72, 2, 2), oval(5.2, 0.22, 1.0, 0.78, 0.86, 2, 2)],
  },
  tail: {
    hingeZ: 13.6, y: 0.02, rudderY: 1.1, post: 14.4, rake: 0.35, thick: 0.1,
    elev: sharp([0.62, 11.8], [2.75, 14.1], [2.9, 14.9], [2.75, 15.1], [0.62, 14.5]),
    fin: sharp([7.0, 0.85], [10.2, 1.3], [12.7, 3.3], [15.1, 3.3], [14.38, 1.05], [14.0, 0.5], [7.0, 0.5]),
    rudder: sharp([14.43, 1.1], [14.99, 2.85], [15.54, 2.85], [15.1, 1.1]),
  },
  rudderMark: { z: 13.6, y: 2.2, r: 0.42 },
  retract: { x: 1.25, y: -1.75, z: 8.6, r: 0.4, top: -0.5, door: pale, leg: 0.09, third: { y: -1.8, z: 3.1, r: 0.26, top: -0.55 } },
  muzzles: [V(0, -0.86, 5.4)],
  paint: {
    seed: 23, tape: [GREEN, PALE],
    top: (r) => camo(r, [GREEN, TAN, BROWN], 1.7, 0.7, 2), under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => { camo(r, [GREEN, TAN, BROWN], 1.7, 0.7, 2); belly(r, body, PALE, 0.3); panels(r, [2.6, 4.5, 11.4, 12.8], [0.4]); r.stain(13.4, 0, 1.2, 0, 0.7, '40,34,28', 0.5); },
    metal: (r) => { r.base({ c: PALE, r: 0.5 }); r.rect(1.62, -3, 1.7, 3, { c: INK }); },
    pod: (r) => { camo(r, [GREEN, TAN, BROWN], 1.7, 0.7, 2); belly(r, duct, PALE, 0.26); r.text('23', 6.35, 0.08, 0.6, RED); r.rect(4.6, -2, 4.86, 2, { c: INK, r: 0.5 }); panels(r, [5.4, 7.6, 9.4], []); },
    vert: (r) => { camo(r, [GREEN, TAN, BROWN], 1.6, 0.6, 2); r.fill((c) => { c.moveTo(12.2, 3.0); c.lineTo(16, 3.0); c.lineTo(16, 4); c.lineTo(12.2, 4); }, { c: '#4f7a5e', r: 0.5 }); },
    horiz: (r) => camo(r, [GREEN, TAN, BROWN], 1.5, 0.6, 2),
  },
  low: {
    hull: [[0, pale], [1.2, pale], [1.7, tan], [2.6, green], [4.2, tan], [6.2, brown], [9.0, green], [12.0, 0x6f6b65]], belly: pale,
    pod: [[4.7, ink], [4.9, green], [5.4, tan], [8.0, green]], wing: [green, tan], under: pale, tailplane: green, fin: tan, rudder: [green],
  },
  fit: (b) => {
    b.rod(0.02, 1.0, 'steel', 'z', 0, -0.04, -0.45);
    b.fairing([oval(5.0, 0.24, 1.06, 0.7, 0.9), oval(6.4, 0.24, 1.08, 0.7, 0.9), oval(9.0, 0.1, 0.98, 0.7, 0.84)], green);
    nozzle(b, 0, 0.02, POST - 0.04, 1.1, 0.6, 0.5, 3.8);
    b.strut(V(0, -0.6, 11.2), V(0, -1.35, 13.4), 0.05, green, 11); // the keel
    b.box(0.16, 0.16, 1.4, ink, 0, -0.82, 6.4); for (const x of [-0.04, 0.04]) b.rod(0.025, 0.7, 'gun', 'z', x, -0.86, 5.5); // twin-barrel gun
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.box(0.62, 1.0, 0.03, 'inside', x, -0.02, 4.69); b.box(0.05, 1.12, 1.5, pale, s * 0.6, -0.02, 4.5); // plate that keeps slow air out
      b.strut(V(s * 0.42, 0.62, 11.6), V(s * 0.46, 0.6, 12.8), 0.09, brown, 0.5);
      b.box(0.08, 0.2, 1.0, pale, s * 1.5, 0.2, 7.9); missile(b, s * 1.5, 0.0, 6.0, 4.2, 0.1, 0xe9e7de); // big ones on the gloves
      b.box(0.08, 0.14, 0.8, pale, s * 0.72, -0.74, 7.2); missile(b, s * 0.72, -0.92, 6.0, 2.5, 0.065, 0xe9e7de); // small ones under the ducts
      b.on(s);
      const p = b.at(0, s, 6.8, 0.2, true); b.blob(0.06, 0.04, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
