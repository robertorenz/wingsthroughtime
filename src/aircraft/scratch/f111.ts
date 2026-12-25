import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, ring, sharp } from './parts';

/**
 * General Dynamics F-111F (1967; the F came in 1970): 19.2 m span with the wings
 * spread, 22.4 m long. A nose like an anteater's, two crew side by side, wings
 * that swing from the shoulders, and quarter-round intakes tucked beneath them.
 */
const POST = 19.3, IN = 1.34, ENG = 1.12;
const TAN = '#9c8660', GREEN = '#55673f', DARK = '#3b4a33', BLACK = '#232527', WHITE = '#dad8ce';
const tan = 0x9e8862, green = 0x5a6b45, dark = 0x414f38, black = 0x27292b;
const body = sections([
  oval(0, 0.04, -0.06, -0.14), oval(1.6, 0.44, 0.38, -0.5, -0.08), oval(3.4, 0.74, 0.62, -0.78, -0.06), oval(5.2, 0.96, 0.98, -0.9, 0, 2, 2.2), oval(7.2, 1.06, 1.14, -0.94, 0.05, 2, 2.4),
  oval(10, 1.2, 1.08, -0.94, 0.05, 2.2, 3), oval(14, 1.36, 0.98, -0.86, 0.05, 2.4, 3.4), oval(17.4, 1.2, 0.8, -0.6, 0.05, 2.6, 3), oval(POST, 0.8, 0.56, -0.3, 0.1, 2.6, 2.6),
]);
const duct = sections([
  oval(8.0, 0.5, 0.46, -0.72, -0.05, 2.6, 2), oval(9.6, 0.62, 0.52, -0.9, -0.1, 2.6, 2.2), oval(13.6, 0.72, 0.6, -0.96, -0.14, 2.6, 2.4), oval(17.0, 0.74, 0.56, -0.86, -0.14), oval(18.7, 0.7, 0.54, -0.8, -0.13),
]);
const W = cranked(
  [[0.9, 6.4], [2.55, 10.2], [3.0, 10.75], [9.25, 12.55], [9.6, 13.0]],
  [[0.9, 15.4], [2.7, 14.1], [3.2, 13.75], [9.25, 14.25], [9.6, 14.3]], 0.6);

export const F111: Airframe = {
  key: 'f111', insignia: 'star47', scale: 0.62, offset: V(0, 0.98, -7.8), body, post: POST, metal: [0, 2.6], girth: 2.0, flex: true, modern: true,
  wings: [{
    ...W, chord: 5.6, y: 0.56, rise: 0.012, thick: 0.05, camber: 0.006, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 4.0, x1: 8.8, chord: 0.5 }, top: { x: 6.4, f: 0.48, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 8.0, z1: 18.7, x: IN, girth: 1.7 },
  cockpit: { z: 5.5, half: 0.5, width: 0.62, depth: 0.8, abreast: 0.34 },
  canopy: {
    frame: dark, frames: [4.85, 5.1, 6.15],
    keys: [
      { z: 3.9, w: 0.36, top: 0.74, mid: 0.56, bot: 0.5, kt: 2.8, kb: 2 }, { z: 4.85, w: 0.7, top: 1.32, mid: 0.6, bot: 0.52, kt: 2.6, kb: 2 },
      { z: 5.5, w: 0.76, top: 1.52, mid: 0.66, bot: 0.56, kt: 2.3, kb: 2 }, { z: 6.2, w: 0.73, top: 1.5, mid: 0.74, bot: 0.64, kt: 2.2, kb: 2 }, { z: 7.5, w: 0.5, top: 1.28, mid: 0.9, bot: 0.8, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 18.8, y: 0.1, rudderY: 1.2, post: 19.35, rake: 0.4, thick: 0.13,
    elev: sharp([1.95, 15.7], [4.4, 19.4], [4.48, 20.7], [4.2, 20.9], [1.95, 20.3]),
    fin: sharp([12.6, 0.9], [14.8, 1.25], [18.0, 3.72], [20.42, 3.72], [19.33, 1.15], [19.0, 0.5], [12.6, 0.5]),
    rudder: sharp([19.4, 1.25], [20.42, 3.68], [21.4, 3.58], [20.8, 1.25]),
  },
  retract: { x: 1.5, y: -1.76, z: 12.2, r: 0.55, top: -0.6, door: black, leg: 0.12, third: { y: -1.92, z: 5.2, r: 0.36, top: -0.6 } },
  muzzles: [V(-0.5, -0.9, 6.6), V(0.5, -0.9, 6.6)],
  paint: {
    seed: 111, tape: [GREEN, BLACK],
    top: (r) => camo(r, [GREEN, TAN, DARK], 2.5, 0.72, 2), under: (r) => r.base({ c: BLACK, r: 0.65 }),
    flank: (r) => {
      camo(r, [GREEN, TAN, DARK], 2.5, 0.72, 2);
      belly(r, body, BLACK, 0.12);
      panels(r, [3.4, 4.4, 6.9, 9, 11.4, 14, 16.4], [0.5]);
      r.fill((c) => { c.moveTo(2, 0.44); c.lineTo(4.4, 0.64); c.lineTo(4.4, 3); c.lineTo(2, 3); }, { c: BLACK, r: 0.8 });
    },
    metal: (r) => { r.base({ c: BLACK, r: 0.6 }); panels(r, [2.56], []); },
    pod: (r) => {
      camo(r, [GREEN, TAN, DARK], 2.5, 0.72, 2);
      belly(r, duct, BLACK, 0.12);
      r.rect(17.2, -3, 19, 3, { c: '#6f6b65', r: 0.42, m: 0.6 });
      panels(r, [8.8, 10.4, 12.4, 14.4, 16.0, 17.2], []);
      r.stain(17.0, 0, 1.8, 0, 0.9, '34,28,22', 0.5);
    },
    vert: (r) => { camo(r, [GREEN, TAN, DARK], 2.1, 0.7, 1); r.text('LN', 18.0, 2.5, 0.68, WHITE); r.text('AF 70', 17.7, 1.8, 0.28, WHITE); r.rect(12, 3.42, 24, 3.66, { c: '#a8301f' }); },
    horiz: (r) => camo(r, [GREEN, TAN, DARK], 2.1, 0.7, 1),
  },
  low: {
    hull: [[0, black], [2.6, tan], [3.4, green], [5.2, tan], [7.2, dark], [10, green], [14, tan], [17.4, 0x6f6b65]], belly: black,
    pod: [[8.0, green], [9.6, tan], [13.6, green], [17.0, 0x6f6b65]],
    wing: [green, tan], under: black, tailplane: green, fin: tan, rudder: [green],
  },
  fit: (b) => {
    b.rod(0.02, 1.0, 'steel', 'z', 0, -0.1, -0.45);
    b.strut(V(0, 1.36, 4.86), V(0, 1.54, 6.2), 0.035, dark, 1.6); // each of the crew has a door of their own
    b.fairing([oval(6.9, 0.45, 1.3, 0.7, 1.0), oval(9, 0.42, 1.28, 0.7, 1.0), oval(15, 0.16, 1.16, 0.6, 0.9)], green);
    b.fairing([oval(8.6, 0.05, -0.86, -1.0, -0.93), oval(9.2, 0.26, -0.8, -1.3, -1.02, 2.4), oval(11.4, 0.26, -0.8, -1.3, -1.02, 2.4), oval(12.2, 0.05, -0.8, -0.96, -0.88)], black); // targeting pod
    b.fairing([oval(18.4, 0.34, 0.42, -0.16, 0.14), oval(20.4, 0.14, 0.24, 0, 0.12), oval(21.0, 0.04, 0.16, 0.06, 0.11)], black);
    b.rod(0.06, 0.4, 'steel', 'z', 0, 0.11, 21.1); // the fuel dump that makes the torch
    for (const s of [-1, 1] as const) {
      b.fairing([oval(7.97, 0.45, 0.4, -0.66, -0.05, 2.6, 2), oval(8.01, 0.45, 0.4, -0.66, -0.05, 2.6, 2)], 'inside', s * IN);
      b.rod(0.44, 0.02, 'inside', 'z', s * IN, -0.1, 7.96);
      b.fairing([oval(7.3, 0.02, -0.02, -0.12, -0.07), oval(8.1, 0.26, 0.34, -0.46, -0.06)], 0x6c7173, s * (IN - 0.34)); // shock cone
      nozzle(b, s * ENG, -0.12, 18.5, 1.3, 0.68, 0.54, 3.2);
      b.strut(V(s * 1.35, -0.8, 15.6), V(s * 1.6, -1.28, 17.4), 0.05, dark, 8); // ventral strakes
      b.on(s);
      for (const x of [3.7, 5.3]) { // laser-guided bombs
        const p = b.at(0, s, x, 0.34, false), y = p.y - 0.5;
        b.box(0.09, 0.32, 1.3, black, p.x, p.y - 0.13, p.z + 0.1);
        b.fairing([ring(p.z - 1.6, 0.04, y), ring(p.z - 1.35, 0.1, y), ring(p.z - 1.0, 0.11, y), ring(p.z - 0.8, 0.22, y), ring(p.z + 0.7, 0.23, y), ring(p.z + 1.3, 0.12, y), ring(p.z + 1.6, 0.11, y)], 0x55603f, p.x);
        for (const z of [-1.1, 1.4]) for (const [w, h] of [[0.7, 0.02], [0.02, 0.7]]) b.box(w * (z < 0 ? 0.7 : 1.1), h * (z < 0 ? 0.7 : 1.1), 0.34, 0x55603f, p.x, y, p.z + z);
      }
      b.on(0);
    }
  },
};
