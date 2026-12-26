import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, seams, sharp, spinner, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Piper PA-38 Tomahawk (1978): 10.36 m span, 7.04 m long. A trainer drawn up after asking ten
 * thousand flying instructors: glass all round, long narrow wings and the tailplane on top
 * of the fin. After the three-view drawing and a photograph of G-BLWP.
 */
const POST = 6.2, COWL = 0.95;
const WHITE = '#f2f2ec', BLUE = '#24539a';
const white = 0xf2f2ec, shade = 0xdfe1dd, blue = 0x24539a, black = 0x25282b;
const body = sections([
  oval(0, 0.22, 0.19, -0.24), oval(0.1, 0.38, 0.28, -0.38, -0.02, 2.4), oval(COWL, 0.5, 0.35, -0.5, 0, 2.8), oval(1.35, 0.54, 0.4, -0.52, 0, 3), oval(2.8, 0.53, 0.42, -0.48, 0, 3), oval(3.35, 0.45, 0.46, -0.38, 0.03, 2.6, 2.8), oval(4.3, 0.27, 0.4, -0.18, 0.1, 2.4, 2.6), oval(5.4, 0.14, 0.37, 0.02, 0.18), oval(POST, 0.05, 0.36, 0.1, 0.23),
]);
const W = cranked([[0.3, 1.5], [5.18, 1.6]], [[0.3, 2.78], [5.18, 2.72]], 0.4);
const LINES: Stripe[] = [
  { z0: 0.4, z1: 6.1, hi: () => 0.14, lo: () => 0.08, color: blue }, { z0: 0.4, z1: 6.1, hi: () => 0.04, lo: () => -0.02, color: blue }, { z0: 0.5, z1: 6.0, hi: () => -0.06, lo: () => -0.1, color: blue },
];
const HULL: [number, number][] = [[0, white], [0.1, white], [COWL, shade], [1.35, white], [2.8, shade], [3.35, white], [4.3, shade], [5.4, white]];

export const TOMAHAWK: Airframe = {
  key: 'tomahawk', insignia: 'star43', scale: 1.02, offset: V(0, 1.05, -2.8), body, post: POST, metal: [0, COWL], girth: 1.25, flex: true, civil: true,
  wings: [{ ...W, y: -0.36, rise: 0.087, thick: 0.16, camber: 0.018, spars: [0.3, 0.72], taut: true, split: true, aileron: { x0: 3.0, x1: 5.0, chord: 0.28 }, sheet: 2048 }],
  cockpit: { z: 2.05, half: 0.42, width: 0.47, depth: 0.7, abreast: 0.24 },
  canopy: {
    frame: white, clear: true, frames: [1.72, 2.62],
    keys: [oval(1.12, 0.47, 0.39, 0.28, 0.33, 3, 2), oval(1.72, 0.53, 0.98, 0.28, 0.36, 2.6, 2), oval(2.3, 0.53, 1.07, 0.28, 0.36, 2.5, 2), oval(2.8, 0.48, 0.96, 0.28, 0.36, 2.4, 2), oval(3.45, 0.36, 0.47, 0.28, 0.34, 2.4, 2)],
  },
  tail: {
    hingeZ: 6.52, y: 1.78, thick: 0.08, stab: sharp([0, 6.02], [1.66, 6.02], [1.66, 6.505], [0, 6.505]), elev: sharp([0.04, 6.535], [1.66, 6.535], [1.66, 6.76], [0.04, 6.76]),
    ...sweptFin(6.06, 0.3, 0.3, [0.06, 1.74], [[4.9, 0.36], [5.45, 0.46], [6.04, 1.74]], [[6.76, 1.74], [6.52, 0.1]]),
  },
  muzzles: [V(-1.8, -0.15, 1.4), V(1.8, -0.15, 1.4)],
  prop: { radius: 0.915, z: -0.1, blades: 2, tip: 0x24539a },
  paint: {
    seed: 38, tape: [WHITE, WHITE],
    top: (r, _, side) => { r.base({ c: WHITE, r: 0.35 }); if (side > 0) r.text('N38BM', 3.2, -0.7, 0.55, BLUE); }, under: (r, _, side) => { r.base({ c: WHITE, r: 0.4 }); if (side < 0) r.text('N38BM', 3.2, -0.7, 0.55, '#25282b'); },
    flank: (r) => { r.base({ c: WHITE, r: 0.35 }); seams(r, [1.4, 3.3], []); stripes(r, LINES); r.rect(3.85, -0.12, 4.95, 0.16, { c: WHITE, r: 0.35 }); r.text('N38BM', 4.4, 0.02, 0.24, BLUE); },
    metal: (r) => { r.base({ c: WHITE, r: 0.35 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.35 }); for (const y of [0.7, 0.8, 0.9]) r.rect(4, y, 8, y + 0.05, { c: BLUE, r: 0.35 }); for (let y = 0.2; y < 1.7; y += 0.12) r.line((c) => { c.moveTo(6.06 + (y - 0.3) * 0.31 + 0.05, y); c.lineTo(8, y); }, 0.02, { c: 'rgba(30,34,38,0.35)' }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [shade] },
  fit: (b) => {
    b.turned(spinner(0.19, 0.32, 0.1), white, 0, b.props[0]);
    b.box(0.26, 0.1, 0.03, 'inside', 0, -0.3, 0.08); b.strut(V(0.18, -0.46, 0.8), V(0.18, -0.62, 0.95), 0.028, 'steel');
    b.strut(V(0, -0.42, 0.8), V(0, -1.0, 0.72), 0.035, 'alu'); b.wheel(0, -1.04, 0.72, 0.17, white);
    b.strut(V(0, 0.4, 4.2), V(0, 0.78, 4.45), 0.008, 'steel'); b.box(0.02, 0.1, 0.35, white, 0, 0.0, 6.35);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.06, 0.05, 'inside', s * 0.24, 0.05, 0.08);
      b.strut(V(s * 0.6, -0.42, 2.25), V(s * 1.46, -1.02, 2.35), 0.034, white, 2.6); b.wheel(s * 1.52, -1.04, 2.35, 0.19, black);
      tipLight(b, s, 5.12, 0.25);
    }
  },
};
