import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, spinner, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Piper PA-46 Malibu (1983; the prototype flew in 1979): 13.1 m span, 8.7 m long. A pressurised
 * cabin for six behind one engine, on the long thin wings of a sailplane. After Piper's
 * drawing and a photograph of C-GBCP.
 */
const POST = 7.85, METAL = 1.0;
const WHITE = '#f5f5f2', NAVY = '#28407e', WINE = '#7a2130';
const white = 0xf5f5f2, shade = 0xe1e4e4, navy = 0x28407e, wine = 0x7a2130, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.24, 0.18, -0.24), oval(0.14, 0.4, 0.3, -0.42, -0.02, 2.3), oval(METAL, 0.55, 0.42, -0.58, 0, 2.3), oval(1.75, 0.64, 0.5, -0.62, 0, 2.2, 2.3), oval(2.45, 0.68, 0.92, -0.62, 0.08, 2.1, 2.3), oval(3.2, 0.69, 0.99, -0.62, 0.1, 2.1, 2.3), oval(5.0, 0.66, 0.96, -0.56, 0.12, 2.1, 2.3), oval(6.5, 0.38, 0.82, -0.1, 0.34), oval(POST, 0.07, 0.7, 0.36, 0.53),
]);
const W = cranked([[0.3, 2.4], [6.55, 2.72]], [[0.3, 4.12], [6.55, 3.52]], 0.45);
const LINES: Stripe[] = [
  { z0: 0.7, z1: 7.7, hi: (z) => -0.2 + Math.max(0, z - 3.6) ** 2 * 0.03, lo: (z) => -0.5 + Math.max(0, z - 3.6) ** 2 * 0.022, color: navy },
  { z0: 1.2, z1: 7.7, hi: (z) => -0.11 + Math.max(0, z - 3.6) ** 2 * 0.033, lo: (z) => -0.16 + Math.max(0, z - 3.6) ** 2 * 0.03, color: wine },
];
const HULL: [number, number][] = [[0, white], [0.14, white], [METAL, shade], [1.75, white], [2.45, white], [3.2, shade], [5.0, white], [6.5, shade]];

export const MALIBU: Airframe = {
  key: 'malibu', insignia: 'star43', scale: 0.88, offset: V(0, 1.0, -3.3), body, post: POST, metal: [0, METAL], girth: 1.6, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: -0.5, rise: 0.079, thick: 0.14, camber: 0.012, spars: [0.28, 0.72], taut: true, aileron: { x0: 4.3, x1: 6.3, chord: 0.24 }, sheet: 2048 }],
  cockpit: { z: 2.6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.76, y: 0.55, stab: sharp([0.05, 7.2], [2.15, 7.42], [2.21, 7.745], [0.05, 7.745]), elev: sharp([0.08, 7.775], [2.21, 7.775], [2.15, 8.02], [0.08, 8.1]),
    ...sweptFin(7.68, 0.7, 0.33, [0.44, 2.2], [[5.8, 0.9], [6.75, 1.05], [7.72, 2.2]], [[8.42, 2.2], [8.03, 0.46]]),
  },
  retract: { x: 1.85, y: -1.25, z: 3.3, r: 0.23, top: -0.4, door: white, leg: 0.05, third: { y: -1.26, z: 0.95, r: 0.19, top: -0.5 } },
  muzzles: [V(-2.4, -0.25, 2.3), V(2.4, -0.25, 2.3)],
  prop: { radius: 1.01, z: -0.1, blades: 3, tip: 0xe9e6dc },
  paint: {
    seed: 46, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.3 }); r.rect(6.1, -5, 7, 1, { c: NAVY, r: 0.35 }); r.rect(5.96, -5, 6.04, 1, { c: WINE, r: 0.35 }); }, under: (r) => r.base({ c: WHITE, r: 0.38 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [1.8, 5.3], []); r.rect(1, -3, 9, -0.48, { c: NAVY, r: 0.35 }); stripes(r, LINES); r.text('N46BM', 5.75, 0.2, 0.22, NAVY); },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.3 }); r.fill((c) => { c.moveTo(6.2, 0.4); c.lineTo(8.8, 1.78); c.lineTo(8.8, 1.2); c.lineTo(6.9, 0.4); }, { c: WINE, r: 0.35 }); r.fill((c) => { c.moveTo(6.9, 0.4); c.lineTo(8.8, 1.12); c.lineTo(8.8, 0.4); }, { c: NAVY, r: 0.35 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, white, navy], under: shade, tailplane: white, fin: wine, rudder: [navy] },
  fit: (b) => {
    b.turned(spinner(0.21, 0.45, 0.1), 'alu', 0, b.props[0]);
    b.facets([...pane(body, 1.82, 2.4, 0.05, 0.6), ...pane(body, 1.92, 2.46, 0.68, 1.06), ...pane(body, 2.58, 3.06, 0.78, 1.14), ...[0, 1, 2].flatMap((i) => pane(body, 3.42 + i * 0.68, 3.8 + i * 0.68, 0.84, 1.14))], WINDOW);
    b.box(0.34, 0.1, 0.03, 'inside', 0, -0.32, 0.1);
    b.strut(V(0, 0.96, 3.6), V(0, 1.3, 3.82), 0.012, white, 4); b.strut(V(0, 0.94, 5.0), V(0, 1.24, 5.2), 0.01, 'steel'); b.blob(0.05, 0.05, 0.08, 0xb0202a, 0, 2.24, 8.2);
    for (const s of [-1, 1] as const) { b.blob(0.1, 0.06, 0.05, 'inside', s * 0.25, 0.04, 0.1); b.strut(V(s * 0.3, -0.52, 1.1), V(s * 0.34, -0.64, 1.35), 0.035, 'steel'); tipLight(b, s, 6.48, 0.2); }
  },
};
