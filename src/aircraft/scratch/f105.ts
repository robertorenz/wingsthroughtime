import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, ring, sharp } from './parts';

/**
 * Republic F-105D Thunderchief (1958): 10.65 m span, 19.6 m long. The "Thud": a
 * waisted body as long as a bomber's, thin swept wings with air intakes raked
 * forward at the roots, and six bombs in a bunch under the belly.
 */
const POST = 17.3;
const TAN = '#a08a63', GREEN = '#5c6e49', DARK = '#43523a', PALE = '#b6bab4', INK = '#1d2022', WHITE = '#e4e2d8';
const tan = 0xa28c66, green = 0x60724d, dark = 0x48573f, pale = 0xb6bab4, black = 0x26292b;
const body = sections([
  oval(0, 0.04, 0.02, -0.06), oval(1.5, 0.36, 0.34, -0.42, -0.04), oval(3.2, 0.57, 0.6, -0.68, -0.02), oval(5, 0.68, 0.86, -0.82, 0), oval(7, 0.72, 1.0, -0.88, 0, 2, 2.2),
  oval(9.8, 0.64, 0.98, -0.86, 0, 2, 2.2), oval(12.8, 0.74, 0.94, -0.84, 0.02, 2, 2.2), oval(15.4, 0.76, 0.86, -0.76, 0.04), oval(POST, 0.64, 0.72, -0.62, 0.05),
]);
const W = cranked(
  [[0.55, 8.7], [0.85, 8.2], [1.5, 7.3], [1.72, 8.55], [5.1, 11.95], [5.325, 12.4]],
  [[0.55, 13.3], [1.72, 13.3], [5.1, 14.3], [5.325, 14.3]], 0.42);

export const F105: Airframe = {
  key: 'f105', insignia: 'star47', scale: 0.74, offset: V(0, 1.32, -7.8), body, post: POST, metal: [0, 1.9], girth: 1.75, flex: true, modern: true,
  wings: [{
    ...W, chord: 4.6, y: 0.12, rise: -0.06, thick: 0.05, camber: 0.004, spars: [0.2, 0.72], taut: true, split: true,
    aileron: { x0: 3.4, x1: 4.9, chord: 0.46 }, top: { x: 3.5, f: 0.52, r: 0.44 }, under: { x: 3.5, f: 0.52, r: 0.44 }, sheet: 2048,
  }],
  cockpit: { z: 4.75, half: 0.55, width: 0.35, depth: 0.85 },
  canopy: {
    frame: dark, frames: [4.1, 4.32, 5.3],
    keys: [
      { z: 3.4, w: 0.18, top: 0.68, mid: 0.52, bot: 0.46, kt: 2.6, kb: 2 }, { z: 4.1, w: 0.38, top: 1.18, mid: 0.56, bot: 0.48, kt: 2.4, kb: 2 },
      { z: 4.75, w: 0.43, top: 1.36, mid: 0.62, bot: 0.54, kt: 2.1, kb: 2 }, { z: 5.4, w: 0.41, top: 1.34, mid: 0.68, bot: 0.6, kt: 2, kb: 2 }, { z: 6.5, w: 0.28, top: 1.16, mid: 0.84, bot: 0.74, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 16.9, y: -0.18, rudderY: 1.35, post: 17.95, rake: 0.29, thick: 0.1,
    elev: sharp([0.62, 15.2], [2.5, 17.2], [2.64, 18.0], [2.55, 18.2], [0.62, 17.5]),
    fin: sharp([12.2, 0.85], [14.0, 1.25], [16.4, 3.72], [18.66, 3.72], [17.93, 1.3], [17.1, 0.9], [17.1, 0.6], [12.2, 0.6]),
    rudder: sharp([17.98, 1.4], [18.66, 3.66], [19.4, 3.56], [19.1, 1.4]),
  },
  side: { z: 6.35, y: 0, r: 0.33 },
  retract: { x: 2.3, y: -2.0, z: 11.4, r: 0.38, top: 0, door: pale, leg: 0.07, third: { y: -2.06, z: 5.3, r: 0.29, top: -0.6 } },
  muzzles: [V(-0.42, 0.18, 2.1)],
  paint: {
    seed: 105, tape: [GREEN, PALE],
    top: (r) => camo(r, [TAN, GREEN, DARK], 1.9, 0.72, 2), under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREEN, TAN, DARK], 1.9, 0.72, 2);
      belly(r, body, PALE, 0.42);
      panels(r, [3.2, 4.0, 6.4, 8.8, 10.6, 12.2, 14.0, 15.6], [-0.35, 0.5]);
      r.text('USAF', 9.5, 0.12, 0.36, INK);
      r.stain(15.8, 0, 1.6, 0, 0.8, '48,38,30', 0.5);
    },
    metal: (r) => { r.base({ c: INK, r: 0.6 }); r.rect(1.5, -3, 2.2, 3, { c: TAN, r: 0.62 }); },
    vert: (r) => { camo(r, [GREEN, TAN, DARK], 1.7, 0.7, 1); r.text('RK', 16.5, 2.5, 0.62, WHITE); r.text('AF 62-229', 16.2, 1.83, 0.24, WHITE); r.rect(12, 3.5, 21, 4, { c: '#2a4c78' }); },
    horiz: (r) => camo(r, [GREEN, TAN, DARK], 1.6, 0.7, 1),
  },
  low: {
    hull: [[0, black], [1.5, tan], [3.2, green], [5, tan], [7, dark], [9.8, green], [12.8, tan], [15.4, green]], belly: pale,
    wing: [green, tan], under: pale, tailplane: green, fin: tan, rudder: [green],
  },
  fit: (b) => {
    b.rod(0.02, 1.0, 'steel', 'z', 0, 0, -0.45);
    b.box(0.05, 0.12, 0.7, 'gun', -0.43, 0.18, 2.4); // the Vulcan gun
    b.fairing([oval(5.8, 0.3, 1.2, 0.7, 0.95), oval(7.4, 0.3, 1.26, 0.7, 0.95), oval(13.4, 0.14, 1.12, 0.7, 0.9)], green); // spine
    b.fairing([oval(11.9, 0.1, 1.5, 1.05, 1.25), oval(12.2, 0.16, 1.52, 1.0, 1.25), oval(14.2, 0.05, 1.4, 1.0, 1.2)], tan); // scoop at the foot of the fin
    b.box(0.2, 0.36, 0.02, 'inside', 0, 1.27, 11.9);
    nozzle(b, 0, 0.05, POST - 0.02, 1.15, 0.66, 0.54, 4.2);
    b.strut(V(0, -0.6, 14.4), V(0, -1.12, 16.4), 0.05, green, 7); // ventral fin
    b.strut(V(0, -0.7, 8.6), V(0, -0.98, 8.6), 0.1, pale, 9);
    for (const [z, k] of [[7.0, 0], [9.0, 1]]) for (const [x, y] of [[0, -1.42], [-0.3, -1.08], [0.3, -1.08]]) { // six 750-pound bombs
      b.fairing([ring(z, 0.03, y), ring(z + 0.35, 0.17, y), ring(z + 1.1, 0.19, y), ring(z + 1.75, 0.05, y)], 0x55603f, x);
      for (const [w, h] of [[0.36, 0.015], [0.015, 0.36]]) b.box(w, h, 0.26, 0x55603f, x, y, z + 1.72 + k * 0.01);
    }
    for (const s of [-1, 1] as const) {
      b.fairing([ // duct behind each raked intake
        oval(8.0, 0.36, 0.34, -0.3, 0.02, 3), oval(9.0, 0.4, 0.38, -0.36, 0.01, 2.6), oval(12.6, 0.1, 0.2, -0.2, 0),
      ], green, s * 0.98);
      b.facets([[V(0.68, 0.26, 8.08), V(1.42, 0.2, 7.28), V(1.42, -0.12, 7.28), V(0.68, -0.24, 8.08)]], 'inside', 0.0001 * s);
      b.on(s);
      const p = b.at(0, s, 2.55, 0.35, false), y = p.y - 0.62; // drop tank
      b.box(0.1, 0.42, 1.5, pale, p.x, p.y - 0.18, p.z + 0.2);
      b.fairing([ring(p.z - 2.6, 0.02, y), ring(p.z - 1.5, 0.25, y), ring(p.z + 0.4, 0.33, y), ring(p.z + 2.2, 0.22, y), ring(p.z + 3.2, 0.03, y)], green, p.x);
      const q = b.at(0, s, 4.25, 0.35, false);
      b.box(0.07, 0.24, 1.0, pale, q.x, q.y - 0.08, q.z + 0.1);
      missile(b, q.x, q.y - 0.26, q.z - 1.5, 2.9, 0.075, 0xe4e2d8);
      b.on(0);
    }
  },
};
