import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, jetPod, oval, pane, sharp, spat, stripeArt, stripes, type Stripe } from './parts';

/**
 * NASA AD-1 (1979): 9.9 m span, 11.8 m long. One straight wing on a pivot:
 * square across for landing, then swung round like a pair of scissors, right
 * tip forward, until it lay sixty degrees askew.
 */
const POST = 11.4;
const WHITE = '#f1f2f0', white = 0xf1f2f0, shade = 0xdfe2e1, blue = 0x23528f, WINDOW = 0x26333b;
const body = sections([oval(0, 0.05, 0.05, -0.07), oval(0.9, 0.28, 0.24, -0.3), oval(2.2, 0.42, 0.44, -0.46), oval(3.2, 0.45, 0.78, -0.5, 0.02), oval(4.2, 0.45, 0.82, -0.5, 0.05), oval(6, 0.44, 0.56, -0.5), oval(8, 0.36, 0.46, -0.42), oval(10, 0.18, 0.34, -0.14, 0.1), oval(POST, 0.05, 0.28, 0.1)]);
const W = cranked([[0, 5.2], [4.5, 5.72], [4.93, 6.0]], [[0, 6.62], [4.5, 6.28], [4.93, 6.14]], 0.45);
const LINES: Stripe[] = [{ z0: 1.0, z1: 11, hi: (z) => 0.04 + Math.max(0, z - 7) * 0.012, lo: (z) => -0.08 + Math.max(0, z - 7) * 0.02, color: blue }];
const HULL: [number, number][] = [[0, blue], [0.9, white], [2.2, shade], [3.2, white], [4.2, shade], [6, white], [8, shade], [10, white]];

export const AD1: Airframe = {
  key: 'ad1', insignia: 'star47', scale: 0.98, offset: V(0, 0.95, -5.6), body, post: POST, metal: [0, 0.9], girth: 1.35, civil: true, sealed: true,
  wings: [{ ...W, y: 0.62, skew: -0.85, thick: 0.13, camber: 0.012, spars: [0.25, 0.7], taut: true, aileron: { x0: 2.6, x1: 4.4, chord: 0.2 }, sheet: 1024 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 10.75, y: 0.24, rudderY: 0.4, post: 10.9, rake: 0.3,
    stab: sharp([0.08, 9.9], [1.25, 10.4], [1.25, 10.7], [0.08, 10.7]), elev: sharp([0.1, 10.8], [1.25, 10.8], [1.22, 11.05], [0.1, 11.15]),
    fin: sharp([8.7, 0.38], [9.6, 0.62], [10.7, 1.6], [11.25, 1.6], [10.85, 0.25]), rudder: sharp([10.95, 0.42], [11.3, 1.6], [11.75, 1.6], [11.45, 0.42]),
  },
  muzzles: [V(-0.3, 0, 0.8), V(0.3, 0, 0.8)],
  paint: {
    seed: 1, tape: [WHITE, WHITE], top: (r) => { r.base({ c: WHITE, r: 0.3 }); r.rect(3.4, -9, 3.6, 3, { c: '#23528f', r: 0.32 }); }, under: coat(WHITE, 0.32),
    flank: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); r.text('NASA', 4.75, 0.2, 0.26, '#b5271e'); r.text('AD-1', 8.6, 0.12, 0.2, '#23528f'); },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); r.rect(-1, -1, 0.4, 1, { c: '#23528f', r: 0.32 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.3 }); r.rect(8, 1.1, 12, 1.32, { c: '#23528f', r: 0.32 }); r.text('N805NA', 10.55, 0.72, 0.17, '#22262a'); }, horiz: coat(WHITE, 0.3),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [blue] },
  fit: (b) => {
    b.facets([...pane(body, 2.45, 3.05, 0.05, 1.2), ...pane(body, 3.12, 3.7, 0.05, 1.2), ...pane(body, 3.77, 4.35, 0.05, 1.2)], WINDOW);
    b.rod(0.4, 0.2, shade, 'y', 0, 0.56, 5.92); b.rod(0.12, 0.06, 'steel', 'y', 0, 0.74, 5.92); // the pivot
    b.strut(V(0, 0, 0.05), V(0, 0, -0.7), 0.012, 'steel');
    for (const s of [-1, 1]) {
      jetPod(b, s * 0.62, 0.12, 7.0, 1.7, 0.22, white);
      b.strut(V(s * 0.3, -0.35, 6.4), V(s * 0.72, -0.78, 6.4), 0.05, white, 3);
      b.wheel(s * 0.75, -0.92, 6.4, 0.2, white); spat(b, s * 0.75, -0.88, 6.4, 0.23, white);
    }
    b.strut(V(0, -0.35, 2.0), V(0, -0.8, 1.95), 0.04, white, 3); b.wheel(0, -0.94, 1.95, 0.17, white);
  },
};
