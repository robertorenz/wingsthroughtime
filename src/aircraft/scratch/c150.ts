import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, seams, sharp, spinner, stripeArt, stripes, sweptFin, type Stripe } from './parts';

/**
 * Cessna 150 (1958; first flew in 1957): 10.11 m span, 7.29 m long. Two seats, a hundred
 * horsepower and three fixed wheels: the aeroplane in which more people learned to fly
 * than in almost any other. Painted after a photograph of C-GYFT.
 */
const POST = 6.75, COWL = 0.9;
const WHITE = '#f3f2ec', ORANGE = '#e0561f';
const white = 0xf3f2ec, shade = 0xe0e1dc, orange = 0xe0561f, black = 0x26282a;
const body = sections([
  oval(0, 0.21, 0.18, -0.24), oval(0.1, 0.36, 0.28, -0.4, -0.02, 2.3), oval(COWL, 0.46, 0.35, -0.54, 0, 2.8), oval(1.35, 0.5, 0.38, -0.57, 0, 3.2), oval(3.2, 0.48, 0.38, -0.52, 0, 3.2), oval(4.0, 0.38, 0.46, -0.38, 0.03, 2.7, 3), oval(5.4, 0.2, 0.41, -0.12, 0.11, 2.4, 2.7), oval(POST, 0.05, 0.36, 0.08, 0.22),
]);
const W = cranked([[0, 1.75], [2.45, 1.75], [5.055, 1.92]], [[0, 3.38], [2.45, 3.38], [5.055, 3.04]], 0.42);
const LINES: Stripe[] = [
  { z0: 0.2, z1: 6.6, hi: (z) => 0.16 - Math.max(0, z - 4) * 0.02, lo: (z) => 0.06 - Math.max(0, z - 4) * 0.01, color: orange },
  { z0: 0.3, z1: 6.5, hi: (z) => -0.02 + Math.max(0, z - 4) * 0.01, lo: (z) => -0.1 + Math.max(0, z - 4) * 0.02, color: orange },
];
const HULL: [number, number][] = [[0, orange], [0.1, white], [COWL, shade], [1.35, white], [3.2, shade], [4.0, white], [5.4, shade]];

export const C150: Airframe = {
  key: 'c150', insignia: 'star43', scale: 0.98, offset: V(0, 1.02, -2.9), body, post: POST, metal: [0, COWL], girth: 1.15, flex: true, civil: true,
  wings: [{ ...W, y: 0.95, rise: 0.02, thick: 0.12, camber: 0.02, spars: [0.3, 0.7], taut: true, split: true, aileron: { x0: 2.75, x1: 4.8, chord: 0.3 }, sheet: 2048 }],
  cockpit: { z: 2.15, half: 0.42, width: 0.43, depth: 0.7, abreast: 0.22 },
  canopy: { frame: white, clear: true, frames: [1.85, 2.75, 3.3], keys: [oval(1.25, 0.44, 0.38, 0.26, 0.32, 3, 2), oval(1.85, 0.49, 0.93, 0.26, 0.34, 3.5, 2), oval(3.1, 0.48, 0.95, 0.26, 0.34, 3.5, 2), oval(4.05, 0.35, 0.49, 0.3, 0.36, 2.8, 2)] },
  tail: {
    hingeZ: 6.5, y: 0.3, stab: sharp([0.04, 5.85], [1.5, 6.05], [1.53, 6.485], [0.04, 6.485]), elev: sharp([0.12, 6.515], [1.53, 6.515], [1.5, 6.8], [0.12, 6.95]),
    ...sweptFin(6.62, 0.3, 0.28, [0.12, 1.82], [[4.9, 0.46], [5.8, 0.6], [6.56, 1.82]], [[7.27, 1.82], [7.0, 0.16]]),
  },
  muzzles: [V(-1.6, 0.9, 1.6), V(1.6, 0.9, 1.6)],
  prop: { radius: 0.875, z: -0.1, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 150, tape: [WHITE, WHITE],
    top: (r, _, side) => { r.base({ c: WHITE, r: 0.35 }); r.rect(4.7, -3, 5.2, 1, { c: ORANGE, r: 0.35 }); if (side > 0) r.text('N150BM', 3.1, -0.8, 0.55, '#c9481a'); }, under: (r, _, side) => { r.base({ c: WHITE, r: 0.4 }); if (side < 0) r.text('N150BM', 3.1, -0.8, 0.55, '#c9481a'); },
    flank: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(0, 0.26, 1.3, 3, { c: ORANGE, r: 0.4 }); seams(r, [1.4, 3.3], []); stripes(r, LINES); r.rect(4.05, -0.14, 5.55, 0.18, { c: WHITE, r: 0.35 }); r.text('N150BM', 4.85, 0.02, 0.27, '#c9481a'); },
    metal: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(0, 0.2, 2, 3, { c: ORANGE, r: 0.4 }); r.rect(-1, -3, 0.16, 3, { c: ORANGE, r: 0.4 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.35 }); for (let i = 0; i < 5; i++) r.fill((c) => { const x = 6.3 + i * 0.13; c.moveTo(x, 0.42); c.lineTo(x + 0.07, 0.42); c.lineTo(x + 0.14, 0.64); c.lineTo(x + 0.07, 0.64); }, { c: ORANGE, r: 0.35 }); r.rect(4, 0.3, 8, 0.38, { c: ORANGE, r: 0.35 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, orange], under: shade, tailplane: white, fin: white, rudder: [shade] },
  fit: (b) => {
    b.turned(spinner(0.2, 0.34, 0.1), orange, 0, b.props[0]);
    b.box(0.26, 0.1, 0.03, 'inside', 0, -0.3, 0.08); b.strut(V(0.17, -0.5, 0.8), V(0.17, -0.66, 0.94), 0.028, 'steel');
    b.strut(V(0, -0.46, 0.7), V(0, -1.08, 0.66), 0.035, 'alu'); b.wheel(0, -1.12, 0.66, 0.18, white);
    b.blob(0.05, 0.07, 0.06, 0xb0202a, 0, 1.88, 7.1); b.strut(V(0, 1.02, 2.5), V(0, 1.4, 2.75), 0.008, 'steel');
    for (const s of [-1, 1] as const) {
      b.blob(0.09, 0.06, 0.05, 'inside', s * 0.22, 0.05, 0.08);
      b.strut(V(s * 0.38, -0.48, 2.85), V(s * 1.1, -1.08, 2.95), 0.034, white, 3.2); b.wheel(s * 1.16, -1.12, 2.95, 0.2, black);
      b.on(s);
      b.strut(V(s * 0.46, -0.38, 2.25), b.at(0, s, 2.55, 0.35, false), 0.036, white, 2);
      const p = b.at(0, s, 5.02, 0.2, true); b.blob(0.05, 0.05, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.05, p.z);
      b.on(0);
    }
  },
};
