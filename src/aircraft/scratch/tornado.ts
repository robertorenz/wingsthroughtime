import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, ring, shark, sharkArt, sharp } from './parts';

/**
 * Panavia Tornado GR1 (1979): 13.9 m span with the wings spread, 16.7 m long. A
 * short, thick body with box intakes, a fin like a barn door, wings on pivots,
 * and the desert sand and shark's teeth that British ones wore in 1991.
 */
const POST = 14.7, IN = 1.12;
const SAND = '#c8a684', DEEP = '#b9977a', INK = '#2b2a2a';
const sand = 0xcaa988, deep = 0xb9987b, dark = 0x4d4843, white = 0xe8e4da;
const body = sections([
  oval(0, 0.04, -0.04, -0.12), oval(1.3, 0.38, 0.3, -0.44, -0.06), oval(2.9, 0.58, 0.55, -0.68, -0.04), oval(4.6, 0.68, 0.9, -0.76, 0, 2, 2.3), oval(6.2, 0.76, 1.04, -0.78, 0.04, 2.1, 2.8),
  oval(8.6, 0.94, 1.02, -0.78, 0.04, 2.4, 3.6), oval(11.4, 1.06, 0.92, -0.74, 0.04, 2.8, 4), oval(13.4, 1.0, 0.76, -0.66, 0.04, 3, 3.6), oval(POST, 0.86, 0.6, -0.54, 0.03, 3, 3),
]);
const duct = sections([
  oval(5.7, 0.36, 0.6, -0.62, 0, 9), oval(7.0, 0.4, 0.64, -0.68, 0, 8), oval(9.4, 0.38, 0.6, -0.7, 0, 5), oval(12.2, 0.24, 0.42, -0.56, -0.05, 3), oval(14.2, 0.08, 0.2, -0.3, -0.05, 2.4),
]);
const W = cranked(
  [[0.9, 5.7], [1.95, 8.1], [2.3, 8.5], [6.65, 10.55], [6.95, 10.95]],
  [[0.9, 11.7], [2.1, 11.2], [6.65, 11.9], [6.95, 11.95]], 0.5);

export const TORNADO: Airframe = {
  key: 'tornado', insignia: 'rafB', scale: 0.8, offset: V(0, 1.02, -7.3), body, post: POST, metal: [0, 1.6], girth: 1.75, flex: true, modern: true,
  wings: [{
    ...W, chord: 4.4, y: 0.72, rise: -0.012, thick: 0.06, camber: 0.006, spars: [0.2, 0.68], taut: true,
    aileron: { x0: 3.2, x1: 6.3, chord: 0.46 }, top: { x: 5.0, f: 0.48, r: 0.36 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 5.7, z1: 14.2, x: IN, girth: 1.2 },
  cockpit: { z: 3.75, half: 0.52, width: 0.35, depth: 0.8 },
  crew: [{ z: 5.1, half: 0.52, width: 0.35, depth: 0.8 }],
  canopy: {
    frame: deep, blown: true, frames: [3.12, 3.32, 4.4],
    keys: [
      { z: 2.4, w: 0.2, top: 0.6, mid: 0.44, bot: 0.38, kt: 2.6, kb: 2 }, { z: 3.12, w: 0.42, top: 1.1, mid: 0.5, bot: 0.42, kt: 2.4, kb: 2 },
      { z: 3.8, w: 0.47, top: 1.34, mid: 0.56, bot: 0.48, kt: 2.1, kb: 2 }, { z: 5.1, w: 0.46, top: 1.42, mid: 0.68, bot: 0.6, kt: 2.1, kb: 2 }, { z: 5.9, w: 0.38, top: 1.3, mid: 0.78, bot: 0.7, kt: 2, kb: 2 }, { z: 6.9, w: 0.2, top: 1.08, mid: 0.84, bot: 0.76, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 14.3, y: 0.08, rudderY: 1.3, post: 14.95, rake: 0.2, thick: 0.11,
    elev: sharp([1.1, 12.4], [3.2, 15.0], [3.4, 15.7], [3.3, 15.95], [1.1, 15.6]),
    fin: sharp([9.0, 0.9], [10.6, 1.45], [13.3, 4.2], [15.55, 4.2], [14.93, 1.25], [14.7, 0.5], [9.0, 0.5]),
    rudder: sharp([14.98, 1.35], [15.48, 3.8], [16.3, 3.8], [16.05, 1.35]),
  },
  retract: { x: 1.4, y: -1.4, z: 9.5, r: 0.42, top: -0.5, door: sand, leg: 0.09, third: { y: -1.5, z: 3.9, r: 0.3, top: -0.5 } },
  muzzles: [V(-0.42, -0.42, 2.3), V(0.42, -0.42, 2.3)],
  rudderMark: { z: 13.35, y: 1.75, r: 0.3 },
  side: { z: 4.95, y: 0.02, r: 0.26 },
  paint: {
    seed: 1991, tape: [SAND, SAND],
    top: (r) => { r.base({ c: SAND, r: 0.75 }); r.line((c) => { c.moveTo(2.25, 1); c.lineTo(2.25, -7); }, 0.03, { c: INK, a: 0.6 }); },
    under: (r) => r.base({ c: SAND, r: 0.75 }),
    flank: (r) => {
      r.base({ c: SAND, r: 0.75 });
      panels(r, [2.8, 3.6, 5.6, 7.4, 9.2, 11, 12.8], [-0.35, 0.5]);
      shark(r, 1.05, 0.72, -0.02);
      r.stain(12.6, 0, 1.8, 0, 0.8, '60,44,32', 0.45);
    },
    metal: (r) => { r.base({ c: SAND, r: 0.7 }); shark(r, 1.05, 0.72, -0.02); r.rect(0, -3, 0.35, 3, { c: DEEP, r: 0.6 }); },
    pod: (r) => { r.base({ c: SAND, r: 0.75 }); panels(r, [6.4, 7.6, 9, 10.6], [-0.3, 0.3]); },
    vert: (r) => {
      r.base({ c: SAND, r: 0.75 });
      r.text('ZA', 12.7, 2.9, 0.5, INK); r.text('G', 13.7, 3.45, 0.5, INK);
      r.rect(8, 4.02, 18, 4.3, { c: INK, a: 0.7 });
      r.stain(13.4, 1.2, 1.6, 0.6, 1.0, '50,40,34', 0.35); // soot from the thrust reversers
    },
    horiz: (r) => r.base({ c: SAND, r: 0.75 }),
  },
  low: {
    hull: [[0, deep], [0.4, sand], [1.3, sand], [2.9, deep], [4.6, sand], [6.2, deep], [8.6, sand], [11.4, deep], [13.4, dark]],
    pod: [[5.7, sand], [7, deep], [9.4, sand], [12.2, deep]], art: sharkArt([1.3, 2.9], 0.78, 1.5, 0.08),
    wing: [sand, deep], under: deep, tailplane: sand, fin: sand, rudder: [deep],
  },
  fit: (b) => {
    b.rod(0.02, 0.9, 'steel', 'z', 0, -0.08, -0.42);
    b.fairing([oval(5.6, 0.34, 1.24, 0.7, 0.95), oval(7.4, 0.32, 1.26, 0.7, 0.95), oval(11, 0.12, 1.1, 0.6, 0.85)], sand);
    b.box(0.09, 0.1, 0.8, 'gun', 0.44, -0.42, 2.65); b.box(0.09, 0.1, 0.8, 'gun', -0.44, -0.42, 2.65);
    b.box(0.32, 0.12, 2.0, sand, 0.78, 0.42, 3.8); // refuelling probe, folded against the side
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.box(0.62, 1.1, 0.03, 'inside', x, 0, 5.7);
      b.facets([[V(0.8, 0.62, 5.1), V(1.46, 0.62, 5.1), V(1.46, 0.6, 5.8), V(0.8, 0.6, 5.8)]], sand, s * 0.0001);
      for (const q of [0.78, 1.46]) b.facets([[V(q, 0.62, 5.08), V(q, 0.62, 5.8), V(q, -0.62, 5.8)]], deep);
      nozzle(b, s * 0.48, 0.0, 14.55, 0.85, 0.47, 0.38, 3);
      b.box(0.7, 0.16, 0.9, dark, s * 0.46, 0.55, 14.8, 0.12); // reverser bucket
      b.fairing([oval(6.4, 0.06, -0.78, -0.96, -0.87), oval(6.9, 0.32, -0.7, -1.2, -0.95, 4), oval(11.4, 0.32, -0.7, -1.2, -0.95, 4), oval(12.0, 0.06, -0.76, -0.94, -0.85)], 0x59604f, s * 0.42); // runway-busting pods
      b.on(s);
      const p = b.at(0, s, 2.75, 0.35, false), y = p.y - 0.66; // the big tanks that crews named after an airship
      b.box(0.1, 0.4, 1.6, sand, p.x, p.y - 0.18, p.z + 0.2);
      b.fairing([ring(p.z - 2.5, 0.03, y), ring(p.z - 1.5, 0.29, y), ring(p.z + 1.3, 0.33, y), ring(p.z + 2.9, 0.04, y)], sand, p.x);
      missile(b, p.x - s * 0.24, p.y - 0.28, p.z - 1.3, 2.8, 0.065, white);
      const q = b.at(0, s, 4.7, 0.35, false);
      b.box(0.08, 0.26, 1.1, sand, q.x, q.y - 0.1, q.z + 0.1);
      b.fairing([ring(q.z - 1.7, 0.03, q.y - 0.36), ring(q.z - 1.2, 0.14, q.y - 0.36), ring(q.z + 1.2, 0.15, q.y - 0.36), ring(q.z + 1.7, 0.05, q.y - 0.36)], 0x59604f, q.x);
      b.on(0);
    }
  },
};
