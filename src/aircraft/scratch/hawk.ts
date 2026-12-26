import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, sharp } from './parts';

/**
 * BAE Systems Hawk T1 (1976): 9.4 m span, 11.2 m long. The trainer that the Red
 * Arrows fly: two seats in steps under one long hood, small intakes over the
 * wing roots, a drooping tailplane, and red paint from end to end.
 */
const POST = 10.4, IN = 0.52;
const RED = '#c01a22', WHITE = '#f2efe8', BLUE = '#1f3f7a', INK = '#1d1e22';
const red = 0xc2222a, deep = 0xa81a22, white = 0xf2efe8, blue = 0x24457f;
const body = sections([
  oval(0, 0.04, 0.0, -0.1), oval(0.7, 0.24, 0.18, -0.32, -0.06), oval(1.8, 0.4, 0.4, -0.54, -0.04), oval(3.2, 0.46, 0.62, -0.66, 0), oval(5, 0.48, 0.86, -0.68, 0, 1.9, 2.2),
  oval(6.6, 0.48, 0.82, -0.66, 0, 1.9, 2.2), oval(8.6, 0.42, 0.62, -0.5, 0.02), oval(POST, 0.31, 0.38, -0.28, 0.05),
]);
const duct = sections([oval(4.05, 0.2, 0.42, -0.2, 0.1, 2.6), oval(4.5, 0.24, 0.45, -0.26, 0.1, 2.4), oval(6.2, 0.18, 0.4, -0.3, 0.05), oval(7.8, 0.03, 0.15, -0.1)]);
const W = cranked([[0.42, 4.5], [4.55, 6.5], [4.69, 6.78]], [[0.42, 7.2], [1.7, 7.15], [4.69, 7.5]], 0.42);

export const HAWK: Airframe = {
  key: 'hawk', insignia: 'rafB', scale: 1.0, offset: V(0, 1.32, -5.9), body, post: POST, metal: [0, 1.3], girth: 1.45, flex: true, modern: true,
  wings: [{
    ...W, y: -0.42, rise: 0.035, thick: 0.09, camber: 0.008, spars: [0.24, 0.68], taut: true, split: true,
    aileron: { x0: 2.9, x1: 4.45, chord: 0.32 }, top: { x: 3.3, f: 0.5, r: 0.36 }, under: { x: 3.3, f: 0.5, r: 0.36 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 4.05, z1: 7.8, x: IN, girth: 0.8 },
  cockpit: { z: 2.95, half: 0.5, width: 0.3, depth: 0.75 },
  crew: [{ z: 4.4, half: 0.5, width: 0.3, depth: 0.75 }],
  canopy: {
    frame: 0x2a2c30, blown: true, frames: [2.42, 3.7, 5.15],
    keys: [
      oval(1.75, 0.13, 0.5, 0.34, 0.4, 2.4, 2), oval(2.42, 0.33, 0.96, 0.4, 0.48, 2.3, 2), oval(3.1, 0.38, 1.16, 0.46, 0.55, 2.1, 2),
      oval(4.4, 0.38, 1.36, 0.58, 0.68, 2.1, 2), oval(5.2, 0.31, 1.26, 0.66, 0.76, 2, 2), oval(6.2, 0.1, 0.92, 0.74, 0.8, 2, 2),
    ],
  },
  tail: {
    hingeZ: 9.9, y: 0.24, rudderY: 0.75, post: 9.95, rake: 0.2, droop: 0.17, thick: 0.08,
    elev: sharp([0.3, 9.1], [2.0, 10.2], [2.18, 10.5], [2.18, 10.85], [0.3, 10.5]),
    fin: sharp([7.0, 0.6], [8.1, 0.95], [9.55, 2.62], [10.72, 2.62], [10.66, 2.4], [10.3, 2.4], [9.93, 0.72], [9.93, 0.3], [7.0, 0.3]),
    rudder: sharp([9.97, 0.75], [10.33, 2.38], [10.75, 2.38], [10.5, 0.75]),
  },
  side: { z: 7.4, y: 0.06, r: 0.24 },
  retract: { x: 1.7, y: -1.5, z: 6.25, r: 0.3, top: -0.4, door: red, leg: 0.05, third: { y: -1.56, z: 2.2, r: 0.22, top: -0.4 } },
  muzzles: [V(0, -0.95, 3.4)],
  paint: {
    seed: 1976, tape: [RED, RED],
    top: (r, w) => {
      r.base({ c: RED, r: 0.28 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.fill((c) => { for (const x of [0.4, 4.7]) c.lineTo(x, at(x, 0.02)); for (const x of [4.7, 0.4]) c.lineTo(x, at(x, 0.13)); }, { c: WHITE, r: 0.3 });
    },
    under: (r, w) => {
      r.base({ c: RED, r: 0.28 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.fill((c) => { for (const x of [0.4, 4.7]) c.lineTo(x, at(x, 0.02)); for (const x of [4.7, 0.4]) c.lineTo(x, at(x, 0.2)); }, { c: WHITE, r: 0.3 });
    },
    flank: (r) => {
      r.base({ c: RED, r: 0.26 });
      r.fill((c) => { c.moveTo(0.4, 0.02); c.lineTo(4.4, -0.04); c.lineTo(10.4, 0.2); c.lineTo(10.4, 0.1); c.lineTo(4.4, -0.2); c.lineTo(0.4, -0.08); }, { c: WHITE, r: 0.3 });
      panels(r, [2.3, 5.4, 6.8, 8.4, 9.5], [-0.4]);
      r.text('ROYAL AIR FORCE', 2.7, 0.12, 0.2, WHITE);
      r.text('XX242', 8.8, -0.12, 0.2, WHITE);
    },
    metal: (r) => { r.base({ c: RED, r: 0.26 }); r.fill((c) => { c.moveTo(0.35, -0.02); c.lineTo(1.4, 0.02); c.lineTo(1.4, -0.09); }, { c: WHITE, r: 0.3 }); r.rect(-1, -2, 0.16, 2, { c: INK, r: 0.5 }); },
    pod: (r) => { r.base({ c: RED, r: 0.26 }); r.rect(4, -2, 4.14, 2, { c: WHITE, r: 0.3 }); panels(r, [5.2], []); },
    vert: (r) => {
      r.base({ c: RED, r: 0.28 });
      const band = (z: number, wide: number, c: string): void => r.fill((k) => { k.moveTo(z, 0.6); k.lineTo(z + 0.42, 2.7); k.lineTo(z + 0.42 + wide, 2.7); k.lineTo(z + wide, 0.6); }, { c, r: 0.3 });
      band(8.72, 0.42, BLUE); band(9.14, 0.42, WHITE);
    },
    horiz: (r) => { r.base({ c: RED, r: 0.28 }); r.line((c) => { c.moveTo(0.3, -9.2); c.lineTo(2.1, -10.36); }, 0.12, { c: WHITE }); },
  },
  low: {
    hull: [[0, 0x2a2c30], [0.2, red], [1.8, deep], [3.2, red], [5, deep], [6.6, red], [8.6, deep]], belly: deep, pod: [[4.05, white], [4.5, red]],
    wing: [red, deep], under: deep, tailplane: red, fin: red, rudder: [white, blue],
  },
  fit: (b) => {
    b.rod(0.016, 0.8, 'steel', 'z', 0, -0.05, -0.36);
    nozzle(b, 0, 0.05, POST - 0.02, 0.4, 0.31, 0.25, 1.5);
    b.fairing([oval(3.4, 0.03, -0.68, -0.78), oval(4.0, 0.17, -0.6, -0.96), oval(6.2, 0.17, -0.6, -0.96), oval(7.4, 0.03, -0.6, -0.7)], white); // smoke tank, where the gun pod goes
    for (const s of [-1, 1] as const) {
      b.blob(0.18, 0.28, 0.02, 'inside', s * (IN + 0.02), 0.11, 4.04);
      b.strut(V(s * 0.2, -0.36, 8.7), V(s * 0.34, -0.66, 9.8), 0.03, red, 5); // strakes
      b.on(s);
      const p = b.at(0, s, 4.6, 0.3, true);
      b.blob(0.05, 0.04, 0.12, s < 0 ? 0xff5a4a : 0x4ed08a, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
