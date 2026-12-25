import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, ring, sharp } from './parts';

/**
 * Mikoyan-Gurevich MiG-17F (1952): 9.63 m span, 11.26 m long. A MiG-15 drawn out
 * by a metre, with thinner wings swept in two steps, three fences on each, an
 * afterburner, and the greens that North Vietnam painted over the bare metal.
 */
const POST = 9.1, UP = 1.05;
const GREEN = '#5e7350', DARK = '#43573f', EARTH = '#8a7a55', BLUE = '#a7bac0', RED = '#d8402f';
const green = 0x637856, dark = 0x485c44, earth = 0x8d7d59, blue = 0xabbec4;
const body = sections([
  oval(0, 0.42, 0.42, -0.42), oval(0.4, 0.54, 0.54, -0.54), oval(1.6, 0.68, 0.68, -0.7, 0), oval(3.2, 0.74, 0.76, -0.76, 0), oval(5.6, 0.72, 0.77, -0.73, 0), oval(7.6, 0.58, 0.63, -0.57, 0), oval(POST, 0.44, 0.46, -0.42, 0.02),
]);
const W = cranked([[0, 2.45], [2.15, 4.6], [4.6, 6.8], [4.81, 7.25]], [[0, 6.3], [1.3, 6.3], [4.5, 8.4], [4.81, 8.4]], 0.42);

export const MIG17: Airframe = {
  key: 'mig17', insignia: 'vietnam', scale: 1.04, offset: V(0, 1.42, -5.5), body, post: POST, metal: [0, 1.0], girth: 1.4, flex: true, modern: true,
  wings: [{
    ...W, y: 0.02, rise: -0.052, thick: 0.085, camber: 0.006, spars: [0.2, 0.7], taut: true,
    aileron: { x0: 2.9, x1: 4.4, chord: 0.42 }, top: { x: 3.7, f: 0.48, r: 0.42 }, under: { x: 3.7, f: 0.48, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.45, half: 0.46, width: 0.32, depth: 0.8 },
  canopy: {
    frame: dark, blown: true, frames: [1.95, 2.15, 2.9],
    keys: [
      { z: 1.5, w: 0.18, top: 0.7, mid: 0.54, bot: 0.48, kt: 2.8, kb: 2 }, { z: 1.95, w: 0.35, top: 1.04, mid: 0.54, bot: 0.48, kt: 2.5, kb: 2 },
      { z: 2.45, w: 0.4, top: 1.18, mid: 0.56, bot: 0.5, kt: 2.1, kb: 2 }, { z: 3.0, w: 0.37, top: 1.1, mid: 0.58, bot: 0.5, kt: 2, kb: 2 },
      { z: 4.1, w: 0.12, top: 0.82, mid: 0.66, bot: 0.56, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 9.5 + UP, y: 1.95, rudderY: 0.6, post: 8.53 + UP, rake: 0.541,
    stab: sharp([0.05, 8.95], [1.55, 10.4], [1.58, 10.538], [0.05, 10.538]),
    elev: sharp([0.08, 10.562], [1.58, 10.562], [1.6, 10.95], [1.48, 11.02], [0.08, 10.85]),
    fin: sharp([5.8, 0.55], [7.2, 0.95], [9.65, 3.05], [10.95, 3.05], [10.89, 2.82], [9.58, 0.62], [9.2, 0.3], [5.8, 0.3]),
    rudder: sharp([9.52, 0.62], [10.83, 2.81], [11.25, 2.81], [10.2, 0.62]),
  },
  retract: { x: 1.85, y: -1.44, z: 4.9, r: 0.33, top: -0.05, door: blue, leg: 0.05, third: { y: -1.52, z: 1.3, r: 0.24, top: -0.5 } },
  muzzles: [V(-0.24, -0.62, 0.75), V(0.24, -0.62, 0.75)],
  side: { z: 6.3, y: 0.14, r: 0.3 },
  paint: {
    seed: 17, tape: [GREEN, BLUE],
    top: (r) => camo(r, [GREEN, DARK, EARTH, DARK], 1.0, 0.62, 2), under: (r) => r.base({ c: BLUE, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREEN, DARK, EARTH, DARK], 1.0, 0.62, 2);
      belly(r, body, BLUE, 0.4);
      panels(r, [1.5, 3.1, 4.6, 6.2, 8.0], [-0.35, 0.35]);
      r.line((c) => { c.moveTo(5.4, -3); c.lineTo(5.4, 3); }, 0.022, { c: '#23291f', h: 0.3 }); // tail section break
      r.text('2047', 1.72, -0.06, 0.42, RED);
      r.stain(8.0, 0, 1.2, 0, 0.6, '34,28,22', 0.5);
    },
    metal: (r) => { camo(r, [GREEN, DARK, EARTH, DARK], 1.0, 0.62, 2); r.rect(0, -3, 0.2, 3, { c: '#aab1b5', r: 0.35, m: 0.5 }); panels(r, [0.98], []); },
    vert: (r) => camo(r, [GREEN, DARK, EARTH, DARK], 1.0, 0.62, 1),
    horiz: (r) => camo(r, [GREEN, DARK, EARTH], 0.9, 0.62, 1),
  },
  low: {
    hull: [[0, 0xaab1b5], [0.3, green], [1.6, dark], [3.2, earth], [5.6, green], [7.6, dark]], belly: blue,
    wing: [green, dark], under: blue, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    b.rod(0.37, 0.02, 'inside', 'z', 0, 0, -0.002);
    b.box(0.09, 0.74, 0.2, green, 0, 0, 0.07); // splitter
    b.fairing([oval(-0.04, 0.1, 0.52, 0.34, 0.42), oval(0.4, 0.15, 0.62, 0.36, 0.48), oval(1.0, 0.03, 0.62, 0.5, 0.56)], dark); // radar gunsight in the lip
    nozzle(b, 0, 0.02, POST - 0.06, 0.42, 0.42, 0.35, 2.4);
    b.blob(0.09, 0.09, 0.55, green, 0, 1.96, 8.3 + UP); // bullet where the tailplane meets the fin
    b.strut(V(0, -0.35, 7.6), V(0, -0.68, 8.7), 0.035, green, 5); // ventral fin
    for (const s of [-1, 1] as const) {
      b.fairing([ // cannon blisters under the chin
        oval(0.8, 0.07, -0.48, -0.66), oval(1.5, 0.1, -0.5, -0.76), oval(2.4, 0.03, -0.6, -0.74),
      ], blue, s * 0.24);
      b.rod(0.035, 0.6, 'gun', 'z', s * 0.24, -0.61, 1.0);
      b.box(0.05, 0.5, 0.8, dark, s * 0.6, 0.05, 7.6); // air brake
      b.on(s);
      for (const x of [1.45, 2.5, 3.55]) { // three wing fences, following the chord
        const [p, q] = [b.at(0, s, x, 0.05, true), b.at(0, s, x, 0.88, true)];
        b.strut(p.setY(p.y + 0.05), q.setY(q.y + 0.05), 0.013, green);
        b.strut(p.clone().setY(p.y + 0.06), q.clone().setY(q.y + 0.06), 0.013, green);
      }
      const p = b.at(0, s, 2.2, 0.42, false), y = p.y - 0.42; // drop tank
      b.strut(V(p.x, p.y, p.z - 0.1), V(p.x, y + 0.1, p.z - 0.1), 0.05, blue, 5);
      b.fairing([ring(p.z - 1.5, 0.03, y), ring(p.z - 0.8, 0.2, y), ring(p.z + 0.2, 0.25, y), ring(p.z + 1.2, 0.16, y), ring(p.z + 1.8, 0.03, y)], blue, p.x);
      b.on(0);
    }
  },
};
