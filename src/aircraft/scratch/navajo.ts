import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, sixPod, spinner, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Piper PA-31 Navajo (1967; first flew in 1964): 12.4 m span, 9.94 m long. The small twin that
 * fed the airlines: long nose, a row of square windows, and nacelles shaped like the snout of
 * a tiger shark. After the drawing and photographs on Wikipedia.
 */
const POST = 9.3, METAL = 1.6, ENG = 1.85, LOW = -0.48, RISE = 0.087, ENGY = LOW + ENG * RISE + 0.18;
const WHITE = '#f3f4f1', BLUE = '#1f5f9e', INK = '#22262a';
const white = 0xf3f4f1, shade = 0xdfe3e3, blue = 0x1f5f9e, black = 0x22262a, WINDOW = 0x222d35;
const body = sections([
  oval(0, 0.05, -0.12, -0.24), oval(0.5, 0.29, 0.07, -0.43, -0.16), oval(1.4, 0.5, 0.3, -0.56, -0.1, 2.1, 2.3), oval(1.95, 0.58, 0.42, -0.6, -0.06, 2.2, 2.5), oval(2.6, 0.64, 0.87, -0.62, 0, 2.4, 2.8), oval(3.3, 0.66, 0.94, -0.62, 0.04, 2.5, 3), oval(6.2, 0.64, 0.91, -0.58, 0.06, 2.5, 3), oval(7.9, 0.36, 0.8, -0.14, 0.28, 2.3, 2.6), oval(POST, 0.08, 0.7, 0.34, 0.52),
]);
const W = cranked([[0, 2.95], [1.0, 2.98], [2.3, 3.4], [6.2, 3.62]], [[0, 5.5], [2.3, 5.32], [6.2, 4.5]], 0.45);
const kick = (z: number): number => Math.max(0, z - 5.5) * 0.09;
const LINES: Stripe[] = [
  { z0: 0.5, z1: 9.1, hi: (z) => 0 + kick(z), lo: (z) => -0.12 + kick(z) * 1.2, color: blue },
  { z0: 0.6, z1: 8.8, hi: (z) => -0.16 + kick(z) * 1.25, lo: (z) => -0.21 + kick(z) * 1.3, color: black },
];
const HULL: [number, number][] = [[0, black], [0.5, white], [1.4, shade], [1.95, white], [2.6, white], [3.3, shade], [6.2, white], [7.9, shade]];

export const NAVAJO: Airframe = {
  key: 'navajo', insignia: 'star43', scale: 0.86, offset: V(0, 1.0, -4), body, post: POST, metal: [0, METAL], girth: 1.5, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: LOW, rise: RISE, thick: 0.14, camber: 0.014, spars: [0.26, 0.7], taut: true, aileron: { x0: 3.9, x1: 6.0, chord: 0.32 }, sheet: 2048 }],
  cockpit: { z: 2.7, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 8.97, y: 0.56, thick: 0.1, stab: sharp([0.05, 8.12], [2.5, 8.5], [2.56, 8.95], [0.05, 8.95]), elev: sharp([0.08, 8.99], [2.56, 8.99], [2.5, 9.25], [0.08, 9.42]),
    ...sweptFin(9.12, 0.7, 0.33, [0.44, 2.46], [[6.7, 0.86], [7.9, 1.02], [9.2, 2.46]], [[9.98, 2.46], [9.52, 0.46]]),
  },
  retract: { x: 2.0, y: -1.36, z: 4.35, r: 0.27, top: -0.45, door: white, leg: 0.055, third: { y: -1.4, z: 1.35, r: 0.22, top: -0.5 } },
  muzzles: [V(-3.2, -0.05, 3.1), V(3.2, -0.05, 3.1)],
  prop: { radius: 1.01, z: 1.25, x: ENG, y: ENGY, blades: 3, tip: 0xe9e6dc },
  paint: {
    seed: 31, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(5.75, -6, 7, 1, { c: BLUE, r: 0.35 }); }, under: (r) => r.base({ c: WHITE, r: 0.4 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [2.0, 6.6], []); stripes(r, LINES); r.text('N31BM', 7.15, 0.24, 0.22, INK); },
    metal: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(-1, -2, 0.34, 2, { c: INK, r: 0.5 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(6, 1.86, 11, 2.02, { c: BLUE, r: 0.35 }); r.rect(6, 1.74, 11, 1.8, { c: INK, r: 0.35 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, white, blue], under: shade, tailplane: white, fin: white, rudder: [blue] },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.19, 0.42, 0.1), 'alu', 0, p);
    b.facets([
      ...pane(body, 2.0, 2.58, 0.05, 0.6), ...pane(body, 2.08, 2.64, 0.68, 1.1), ...pane(body, 2.72, 3.12, 0.76, 1.16),
      ...[0, 1, 2, 3].flatMap((i) => pane(body, 3.3 + i * 0.68, 3.78 + i * 0.68, 0.82, 1.16)), ...pane(body, 6.06, 6.34, 0.88, 1.12),
    ], WINDOW);
    b.strut(V(0, 0.9, 4.6), V(0, 1.24, 4.82), 0.014, white, 4); b.strut(V(0, 0.88, 6.0), V(0, 1.18, 6.2), 0.01, 'steel'); b.blob(0.06, 0.06, 0.08, 0xb0202a, 0, 2.52, 9.6);
    for (const s of [-1, 1] as const) {
      b.on(s); const x = s * ENG;
      sixPod(b, x, ENGY, 1.33, 4.5, white, 1.04);
      for (const q of [-1, 1]) b.box(0.02, 0.05, 1.7, blue, x + q * 0.482, ENGY + 0.02, 2.9);
      b.on(0); tipLight(b, s, 6.12, 0.25, 1.2);
    }
  },
};
