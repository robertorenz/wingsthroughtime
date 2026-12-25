import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, nozzle, oval, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Grumman X-29 (1984): 8.3 m span, 14.7 m long without its probe. Wings swept
 * forward, on the nose of an old F-5: so unsteady that three computers had to
 * correct it forty times a second.
 */
const POST = 13.6;
const WHITE = '#f0f1ee', white = 0xf0f1ee, shade = 0xdde0de, blue = 0x23528f, red = 0xb5271e;
const body = sections([oval(0, 0.05, 0.05, -0.05), oval(1.2, 0.27, 0.27, -0.28), oval(2.8, 0.42, 0.46, -0.48), oval(4.0, 0.48, 0.66, -0.56), oval(5.4, 0.54, 0.84, -0.6), oval(7.4, 0.72, 0.86, -0.64, 0.05, 2.4), oval(11, 0.7, 0.72, -0.62, 0.05, 2.4), oval(POST, 0.46, 0.48, -0.44)]);
const W = cranked([[0.65, 7.6], [1.25, 9.35], [4.0, 7.75], [4.14, 7.8]], [[0.65, 12.0], [1.25, 11.7], [4.0, 9.05], [4.14, 8.9]], 0.4);
const LINES: Stripe[] = [
  { z0: 2.4, z1: 13.4, hi: (z) => 0.06 + Math.max(0, z - 6) * 0.01, lo: (z) => -0.06 + Math.max(0, z - 6) * 0.01, color: blue },
  { z0: 2.8, z1: 13.4, hi: (z) => -0.1 + Math.max(0, z - 6) * 0.01, lo: (z) => -0.16 + Math.max(0, z - 6) * 0.01, color: red },
];
const HULL: [number, number][] = [[0, 0x2b2f33], [1.2, white], [2.8, shade], [4, white], [5.4, shade], [7.4, white], [9.2, shade], [11, white]];

export const X29: Airframe = {
  key: 'x29', insignia: 'star47', scale: 0.92, offset: V(0, 1.55, -7.6), body, post: POST, metal: [0, 1.2], girth: 1.6, flex: true, modern: true,
  wings: [{ ...W, y: 0.12, thick: 0.05, camber: 0.003, spars: [0.2, 0.72], taut: true, split: true, aileron: { x0: 1.5, x1: 3.8, chord: 0.45 }, top: { x: 2.8, f: 0.45, r: 0.38 }, under: { x: 2.8, f: 0.45, r: 0.38 }, sheet: 1024 }],
  cockpit: { z: 4.3, half: 0.42, width: 0.27, depth: 0.7 },
  canopy: { frame: white, blown: true, frames: [3.85, 4.9], keys: [oval(3.0, 0.14, 0.56, 0.46, 0.48), oval(3.85, 0.3, 1.08, 0.58, 0.68), oval(4.5, 0.33, 1.24, 0.66, 0.78), oval(5.2, 0.28, 1.14, 0.74, 0.84), oval(6.4, 0.08, 0.92, 0.82, 0.84)] },
  tail: {
    hingeZ: 7.0, y: 0.3, rudderY: 0.75, post: 13.2, rake: 0.36, thick: 0.09,
    elev: sharp([0.78, 5.9], [2.0, 7.2], [2.05, 7.75], [0.8, 7.9]), // the canards
    fin: sharp([10.0, 0.6], [11.2, 0.95], [13.0, 3.0], [14.05, 3.0], [13.15, 0.45]), rudder: sharp([13.25, 0.78], [14.1, 3.0], [14.6, 3.0], [14.1, 0.78]),
  },
  retract: { x: 0.95, y: -1.75, z: 9.6, r: 0.33, top: -0.4, door: white, leg: 0.07, third: { y: -1.72, z: 4.6, r: 0.24, top: -0.4 } },
  muzzles: [V(-0.35, 0.1, 1.6), V(0.35, 0.1, 1.6)],
  paint: {
    seed: 29, tape: [WHITE, WHITE], top: (r, _w, side) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [1.4], []); if (side > 0) r.text('X-29', 2.6, -1.75, 0.4, '#23528f'); }, under: coat(WHITE, 0.34),
    flank: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); seams(r, [3.4, 7.0, 9.6, 12], []); r.text('X-29', 5.35, 0.2, 0.34, '#23528f'); r.text('NASA', 9.6, 0.5, 0.3, '#b5271e'); },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); r.rect(-1, -1, 0.7, 1, { c: '#2b2f33', r: 0.45 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.3 }); r.rect(9, 2.4, 15, 2.62, { c: '#23528f', r: 0.3 }); r.rect(9, 2.26, 15, 2.36, { c: '#b5271e', r: 0.3 }); r.text('NASA', 13.0, 1.5, 0.36, '#b5271e'); r.text('003', 12.8, 1.05, 0.26, '#22262a'); }, horiz: coat(WHITE, 0.3),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [blue] },
  fit: (b) => {
    b.strut(V(0, 0, 0.05), V(0, 0, -1.7), 0.022, 'steel');
    for (const s of [-1, 1] as const) {
      b.fairing([oval(6.2, 0.24, 0.48, -0.44, 0.02, 3), oval(6.9, 0.3, 0.5, -0.48, 0.02, 3), oval(10, 0.24, 0.42, -0.44, 0, 3), oval(12.6, 0.08, 0.2, -0.2)], white, s * 0.72);
      b.box(0.36, 0.76, 0.02, 'inside', s * 0.72, 0.02, 6.19);
      b.strut(V(s * 0.9, 0.1, 11.6), V(s * 0.9, 0.1, 14.3), 0.34, white, 0.16); // strakes back to the tail
    }
    nozzle(b, 0, 0.02, POST - 0.05, 0.95, 0.46, 0.38, 3.2);
  },
};
