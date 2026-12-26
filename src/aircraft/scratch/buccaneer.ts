import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, sharp } from './parts';

/**
 * Blackburn Buccaneer S.2B (1965): 13.41 m span, 19.33 m long. Built to hide from ships
 * below the horizon: a swollen waist, two Speys in great round cheeks, air blown
 * over the wings, and a tail that splits open to stop it. In the desert pink of 1991.
 */
const POST = 16.9, ENG = 1.22, Y = -0.02;
const PINK = '#c4a283', DARK = '#a98a6d', BLACK = '#25262a', RED = '#a8301f', WHITE = '#ece9df';
const pink = 0xc8a788, shade = 0xb39577, black = 0x2a2b2f;
const body = sections([
  oval(0, 0.06, -0.12, -0.28), oval(0.9, 0.36, 0.14, -0.6, -0.2), oval(2.4, 0.6, 0.56, -0.82, -0.1), oval(4.2, 0.72, 0.82, -0.92, 0), oval(6.6, 0.76, 0.96, -0.94, 0.02), oval(9.4, 0.8, 0.98, -0.94, 0.02), oval(12.0, 1.02, 0.98, -0.92, 0.04), oval(14.0, 0.92, 0.9, -0.74, 0.08), oval(POST, 0.46, 0.7, -0.3, 0.2),
]);
const jet = sections([ring(5.1, 0.52, -0.08), ring(5.7, 0.66, -0.08), ring(9.0, 0.7, -0.08), ring(11.6, 0.58, -0.12), ring(13.2, 0.4, -0.16)]);
const W = cranked([[0.9, 6.5], [2.1, 8.0], [5.6, 10.2], [6.5, 11.2], [6.705, 11.6]], [[0.9, 12.3], [2.1, 12.0], [6.5, 13.1], [6.705, 13.1]], 0.46);

export const BUCCANEER: Airframe = {
  key: 'buccaneer', insignia: 'rafPale', scale: 0.8, offset: V(0, 1.2, -7.4), body, post: POST, metal: [0, 1.7], girth: 1.9, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: 0.0, thick: 0.075, camber: 0.006, spars: [0.2, 0.7], taut: true,
    aileron: { x0: 3.9, x1: 6.3, chord: 0.5 }, top: { x: 4.9, f: 0.5, r: 0.4 }, sheet: 2048,
  }],
  pod: { at: jet, z0: 5.1, z1: 13.2, x: ENG, girth: 1.3 },
  cockpit: { z: 3.35, half: 0.5, width: 0.36, depth: 0.85 },
  crew: [{ z: 4.75, half: 0.45, width: 0.36, depth: 0.8 }],
  canopy: {
    frame: shade, frames: [2.7, 2.92, 4.05],
    keys: [oval(2.0, 0.16, 0.52, 0.36, 0.42, 2.6, 2), oval(2.7, 0.38, 1.06, 0.5, 0.58, 2.4, 2), oval(3.4, 0.44, 1.3, 0.58, 0.68, 2.1, 2), oval(4.8, 0.44, 1.38, 0.66, 0.78, 2.1, 2), oval(5.6, 0.34, 1.22, 0.76, 0.86, 2, 2), oval(6.5, 0.12, 1.0, 0.86, 0.92, 2, 2)],
  },
  tail: {
    hingeZ: 17.3, y: 3.1, rudderY: 0.95, post: 16.75, rake: 0.3, thick: 0.14,
    elev: sharp([0.05, 15.5], [2.1, 16.6], [2.2, 17.6], [2.05, 17.9], [0.05, 17.85]),
    fin: sharp([11.6, 0.9], [13.4, 1.25], [15.3, 3.0], [17.35, 3.0], [16.73, 0.95], [16.4, 0.5], [11.6, 0.5]),
    rudder: sharp([16.78, 1.0], [17.33, 2.85], [17.95, 2.85], [17.7, 1.0]),
  },
  side: { z: 12.4, y: 0.42, r: 0.24 },
  retract: { x: 1.7, y: -1.95, z: 9.4, r: 0.44, top: -0.5, door: pink, leg: 0.08, third: { y: -2.0, z: 3.0, r: 0.3, top: -0.7 } },
  muzzles: [V(-0.5, -0.6, 3), V(0.5, -0.6, 3)],
  paint: {
    seed: 1991, tape: [PINK, PINK],
    top: (r) => { r.base({ c: PINK, r: 0.66 }); panels(r, [3.7], []); r.stain(4, -11, 3, 0, 2, '70,52,40', 0.15); }, under: (r) => r.base({ c: PINK, r: 0.66 }),
    flank: (r) => {
      r.base({ c: PINK, r: 0.64 }); panels(r, [2.4, 5.8, 8, 10.4, 13.4, 15.4], [0.5]);
      for (let i = 0; i < 11; i++) r.fill((c) => { c.moveTo(2.75 + i * 0.16, -0.08); c.lineTo(2.81 + i * 0.16, -0.08); c.lineTo(2.81 + i * 0.16, -0.24); c.lineTo(2.78 + i * 0.16, -0.29); c.lineTo(2.75 + i * 0.16, -0.24); }, { c: BLACK }); // one bomb for each sortie
      r.stain(14.6, -0.1, 2.2, 0, 0.5, '50,36,28', 0.35);
    },
    metal: (r) => { r.base({ c: DARK, r: 0.6 }); panels(r, [1.62], []); },
    pod: (r) => { r.base({ c: PINK, r: 0.64 }); r.rect(5, -3, 5.28, 3, { c: '#8d979c', r: 0.35, m: 0.5 }); panels(r, [6.4, 8.4, 10.2, 11.8], [0]); r.text('XX885', 11.0, 0.0, 0.26, BLACK); r.rect(12.6, -3, 14, 3, { c: '#6f6b65', r: 0.42, m: 0.6 }); r.stain(12.0, 0, 1.4, 0, 0.8, '40,30,24', 0.4); },
    vert: (r) => { r.base({ c: PINK, r: 0.64 }); r.text('S', 16.2, 2.15, 0.72, RED); r.fill((c) => c.arc(15.0, 1.35, 0.2, 0, 7), { c: WHITE }); r.fill((c) => c.arc(15.0, 1.35, 0.13, 0, 7), { c: BLACK }); },
    horiz: (r) => r.base({ c: PINK, r: 0.64 }),
  },
  low: {
    hull: [[0, shade], [1.7, pink], [4.2, shade], [6.6, pink], [9.4, shade], [12.0, pink], [14.0, shade]], belly: pink,
    pod: [[5.1, 0x8d979c], [5.4, pink], [9.0, shade], [11.6, 0x6f6b65]], wing: [pink, shade], under: shade, tailplane: pink, fin: pink, rudder: [shade],
  },
  fit: (b) => {
    b.strut(V(0, 0.42, 1.85), V(0, 0.62, 1.4), 0.05, shade); b.rod(0.03, 1.0, 'steel', 'z', 0, 0.62, 0.9); // refuelling probe
    b.fairing([oval(6.0, 0.3, 1.2, 0.8, 1.0), oval(8.0, 0.28, 1.2, 0.8, 1.0), oval(12.4, 0.12, 1.08, 0.7, 0.9)], pink);
    b.fairing([oval(16.8, 0.44, 0.7, -0.28, 0.2, 2.6), oval(18.2, 0.34, 0.54, -0.12, 0.2, 2.6), oval(19.3, 0.05, 0.3, 0.1, 0.2)], shade); b.box(0.02, 0.86, 2.3, black, 0, 0.2, 18.0); // the two halves of the air brake
    b.blob(0.22, 0.17, 1.5, pink, 0, 3.08, 16.8);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.rod(0.5, 0.03, 'inside', 'z', x, -0.08, 5.12); b.blob(0.2, 0.2, 0.36, 'alu', x, -0.08, 5.14);
      b.rod(0.34, 0.5, 0x5d5a57, 'z', x, -0.17, 13.3, 0.39); b.rod(0.29, 0.02, 'inside', 'z', x, -0.17, 13.56); b.glow(x, -0.17, 13.58, 0.22); b.flame(x, -0.17, 13.6, 1.5, 0.19);
      b.on(s);
      const p = b.at(0, s, 3.0, 0.35, false), T = (dz: number, r: number) => ring(p.z + dz, r, p.y - 0.5);
      b.box(0.1, 0.34, 1.5, pink, p.x, p.y - 0.14, p.z + 0.1);
      b.fairing([T(-1.7, 0.04), T(-1.3, 0.13), T(-0.7, 0.23), T(0.7, 0.23), T(1.5, 0.12)], 0x55603f, p.x); // laser-guided bomb
      for (const [dz, k] of [[-1.2, 0.5], [1.35, 0.9]]) { b.box(k, 0.02, 0.34, 0x55603f, p.x, p.y - 0.5, p.z + dz); b.box(0.02, k, 0.34, 0x55603f, p.x, p.y - 0.5, p.z + dz); }
      const q = b.at(0, s, 4.4, 0.35, false); b.box(0.08, 0.28, 1.2, pink, q.x, q.y - 0.1, q.z); b.fairing([ring(q.z - 1.3, 0.09, q.y - 0.36), ring(q.z - 0.9, 0.15, q.y - 0.36), ring(q.z + 1.2, 0.15, q.y - 0.36), ring(q.z + 1.6, 0.05, q.y - 0.36)], shade, q.x);
      const l = b.at(0, s, 6.55, 0.2, true); b.blob(0.06, 0.05, 0.13, s < 0 ? 0xb0202a : 0x2f8f56, l.x, l.y, l.z);
      b.on(0);
    }
  },
};
