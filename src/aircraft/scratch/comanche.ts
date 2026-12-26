import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, spinner, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Piper PA-24 Comanche (1958; first flew in 1956): 10.97 m span, 7.62 m long. All metal, thin
 * tapered wings, wheels that fold away and a tailplane that moves in one piece. The colours
 * are those of a photographed Comanche in Canada.
 */
const POST = 6.75, METAL = 1.0;
const WHITE = '#f3f3ee', BLUE = '#1f55a3', GOLD = '#e3a92f';
const white = 0xf3f3ee, shade = 0xdfe2e1, blue = 0x1f55a3, gold = 0xe3a92f, WINDOW = 0x25323a;
const body = sections([
  oval(0, 0.22, 0.15, -0.2), oval(0.12, 0.36, 0.25, -0.36, -0.02, 2.4), oval(METAL, 0.48, 0.36, -0.52, 0, 2.6, 2.8), oval(1.6, 0.54, 0.44, -0.58, 0, 2.7, 3), oval(2.25, 0.56, 0.95, -0.6, 0.02, 2.5, 3), oval(3.0, 0.55, 1.02, -0.58, 0.04, 2.5, 3), oval(3.85, 0.47, 0.88, -0.46, 0.08, 2.4, 2.8), oval(4.9, 0.3, 0.64, -0.22, 0.15, 2.3, 2.6), oval(5.9, 0.15, 0.5, 0.02, 0.23), oval(POST, 0.05, 0.43, 0.17, 0.3),
]);
const W = cranked([[0.3, 1.72], [0.95, 1.96], [5.485, 2.3]], [[0.3, 3.98], [5.485, 3.42]], 0.42);
const LINES: Stripe[] = [
  { z0: 0.3, z1: 6.6, hi: (z) => 0.1 - Math.max(0, z - 4) * 0.02, lo: (z) => -0.16 + Math.max(0, z - 3) * 0.03, color: blue },
  { z0: 0.3, z1: 2.1, hi: (z) => 0.24 + z * 0.05, lo: (z) => 0.16 + z * 0.02, color: gold },
];
const HULL: [number, number][] = [[0, white], [0.12, white], [METAL, shade], [1.6, white], [2.25, white], [3.0, shade], [3.85, white], [4.9, shade], [5.9, white]];

export const COMANCHE: Airframe = {
  key: 'comanche', insignia: 'star43', scale: 0.98, offset: V(0, 1.02, -3), body, post: POST, metal: [0, METAL], girth: 1.5, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: -0.42, rise: 0.087, thick: 0.13, camber: 0.012, spars: [0.3, 0.72], taut: true, aileron: { x0: 3.2, x1: 5.2, chord: 0.3 }, sheet: 2048 }],
  cockpit: { z: 2.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.62, y: 0.32, elev: sharp([0.05, 6.22], [1.88, 6.42], [1.93, 7.05], [0.05, 7.05]),
    ...sweptFin(6.62, 0.4, 0.35, [0.24, 1.75], [[4.9, 0.62], [5.8, 0.72], [6.5, 1.75]], [[7.36, 1.75], [6.98, 0.26]]),
  },
  retract: { x: 1.45, y: -1.12, z: 3.0, r: 0.22, top: -0.35, door: white, leg: 0.045, third: { y: -1.14, z: 0.85, r: 0.19, top: -0.45 } },
  muzzles: [V(-1.9, -0.2, 2.0), V(1.9, -0.2, 2.0)],
  prop: { radius: 0.98, z: -0.1, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 24, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(5.0, -4, 6, 1, { c: BLUE, r: 0.35 }); r.rect(4.86, -4, 4.94, 1, { c: GOLD, r: 0.35 }); r.rect(0.65, -1.7, 1.0, -0.3, { c: '#2b2d2f', r: 0.8 }); },
    under: (r) => r.base({ c: WHITE, r: 0.4 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [1.65, 4.3], []); stripes(r, LINES); r.text('N24BM', 4.75, -0.02, 0.2, WHITE); },
    metal: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(0, 0.26, 2, 3, { c: GOLD, r: 0.4 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: BLUE, r: 0.35 }); r.fill((c) => { c.moveTo(6.75, 0); c.lineTo(7.3, 2); c.lineTo(8, 2); c.lineTo(8, 0); }, { c: GOLD, r: 0.35 }); r.fill((c) => { c.moveTo(4, -1); c.lineTo(7.4, -1); c.lineTo(7.4, 0.5); c.lineTo(6.2, 0.5); c.lineTo(5.7, 1.2); c.lineTo(4, 1.2); }, { c: WHITE, r: 0.33 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, blue], under: shade, tailplane: white, fin: blue, rudder: [gold] },
  fit: (b) => {
    b.turned(spinner(0.2, 0.42, 0.1), 'alu', 0, b.props[0]);
    b.facets([...pane(body, 1.68, 2.24, 0.05, 0.9), ...pane(body, 2.32, 2.92, 0.8, 1.2), ...pane(body, 3.0, 3.62, 0.8, 1.18), ...pane(body, 3.7, 4.02, 0.84, 1.14)], WINDOW);
    b.box(0.3, 0.09, 0.03, 'inside', 0, -0.28, 0.09); b.strut(V(0.18, -0.5, 0.9), V(0.18, -0.68, 1.05), 0.028, 'steel');
    b.strut(V(0, 1.0, 3.2), V(0, 1.4, 3.45), 0.01, 'steel'); b.blob(0.05, 0.06, 0.06, 0xb0202a, 0, 1.79, 7.0);
    for (const s of [-1, 1] as const) { b.blob(0.1, 0.06, 0.05, 'inside', s * 0.24, 0.04, 0.09); tipLight(b, s, 5.42, 0.2); }
  },
};
