import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, spinner, stripeArt, stripes, sharp, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Cessna 185 Skywagon (1961; first flew in 1960): 10.92 m span, 7.85 m long. Six seats, three
 * hundred horsepower and a tailwheel, for places with no runway. After Cessna's drawing and
 * a photograph of C-FFXO in the far north of Canada.
 */
const POST = 7.15, COWL = 1.1;
const WHITE = '#f2f2ed', GOLD = '#e2a227', INK = '#23272b';
const white = 0xf2f2ed, shade = 0xdfe2df, gold = 0xe2a227, black = 0x23272b, WINDOW = 0x26343b;
const body = sections([
  oval(0, 0.22, 0.2, -0.26), oval(0.12, 0.38, 0.3, -0.44, -0.02, 2.4), oval(COWL, 0.5, 0.38, -0.6, 0, 2.8), oval(1.45, 0.54, 0.41, -0.64, 0, 3.0, 3.2), oval(2.05, 0.56, 0.96, -0.64, 0.02, 3.0, 3.2), oval(3.5, 0.55, 1.0, -0.6, 0.02, 3.0, 3.2), oval(4.4, 0.45, 0.72, -0.48, 0.04, 2.7, 3), oval(5.8, 0.24, 0.5, -0.2, 0.12, 2.5, 2.7), oval(POST, 0.05, 0.4, 0.06, 0.24),
]);
const W = cranked([[0, 1.85], [2.6, 1.85], [5.46, 2.05]], [[0, 3.5], [2.6, 3.5], [5.46, 3.15]], 0.42);
const rise = (z: number): number => Math.max(0, z - 4) * 0.04;
const LINES: Stripe[] = [
  { z0: 0.3, z1: 6.9, hi: (z) => 0.12 + rise(z) * 0.4, lo: (z) => 0.05 + rise(z) * 0.4, color: black },
  { z0: 0.3, z1: 6.9, hi: (z) => 0.0 + rise(z) * 0.4, lo: (z) => -0.12 + rise(z) * 0.5, color: gold },
];
const HULL: [number, number][] = [[0, gold], [0.12, white], [COWL, shade], [1.45, white], [2.05, white], [3.5, shade], [4.4, white], [5.8, shade]];

export const C185: Airframe = {
  key: 'c185', insignia: 'star43', scale: 0.93, offset: V(0, 1.1, -3.1), body, post: POST, metal: [0, COWL], girth: 1.5, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: 1.02, rise: 0.03, thick: 0.12, camber: 0.022, spars: [0.3, 0.7], taut: true, split: true, aileron: { x0: 3.0, x1: 5.2, chord: 0.3 }, sheet: 2048 }],
  cockpit: { z: 2.3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.92, y: 0.32, stab: sharp([0.04, 6.15], [1.65, 6.42], [1.68, 6.905], [0.04, 6.905]), elev: sharp([0.12, 6.935], [1.68, 6.935], [1.64, 7.22], [0.12, 7.38]),
    ...sweptFin(7.1, 0.3, 0.07, [0.1, 1.86], [[4.7, 0.62], [5.9, 0.78], [6.35, 1.02], [6.72, 1.86]], [[7.5, 1.86], [7.58, 0.4], [7.45, 0.14]]),
  },
  muzzles: [V(-1.8, 1.0, 1.7), V(1.8, 1.0, 1.7)],
  prop: { radius: 1.04, z: -0.1, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 185, tape: [WHITE, WHITE],
    top: (r, _, side) => { r.base({ c: WHITE, r: 0.35 }); r.rect(5.0, -3, 5.32, 1, { c: GOLD, r: 0.35 }); r.rect(5.32, -3, 6, 1, { c: INK, r: 0.4 }); if (side > 0) r.text('N185BM', 3.3, -0.82, 0.58, INK); },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.4 }); r.rect(5.0, -3, 5.32, 1, { c: GOLD, r: 0.35 }); if (side < 0) r.text('N185BM', 3.3, -0.82, 0.58, INK); },
    flank: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(0, 0.28, 1.4, 3, { c: GOLD, r: 0.4 }); seams(r, [1.5, 4.15], []); stripes(r, LINES); r.text('N185BM', 5.2, -0.16, 0.18, INK); r.stain(1.2, -0.5, 2.6, -0.5, 0.25, '80,70,55', 0.3); },
    metal: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(0, 0.2, 2, 3, { c: GOLD, r: 0.4 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(4, 0.52, 9, 0.6, { c: INK, r: 0.35 }); r.rect(4, 0.36, 9, 0.48, { c: GOLD, r: 0.35 }); for (let y = 0.7; y < 1.8; y += 0.13) r.line((c) => { c.moveTo(7.18, y); c.lineTo(8, y); }, 0.02, { c: 'rgba(30,34,38,0.3)' }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, gold], under: shade, tailplane: white, fin: white, rudder: [shade] },
  fit: (b) => {
    b.turned(spinner(0.21, 0.42, 0.1), gold, 0, b.props[0]);
    b.facets([...pane(body, 1.52, 2.02, 0.05, 1.0), ...pane(body, 2.12, 2.72, 0.86, 1.24), ...pane(body, 2.86, 3.34, 0.88, 1.24), ...pane(body, 3.48, 3.98, 0.9, 1.2)], WINDOW);
    b.box(0.3, 0.1, 0.03, 'inside', 0, -0.33, 0.09); b.strut(V(0.18, -0.55, 0.9), V(0.18, -0.74, 1.05), 0.03, 'steel');
    b.fairing([oval(1.6, 0.05, -0.62, -0.72), oval(2.0, 0.34, -0.56, -0.86, -0.66, 2.6), oval(3.6, 0.34, -0.54, -0.86, -0.64, 2.6), oval(4.5, 0.05, -0.46, -0.56)], white); // cargo pod
    b.strut(V(0, 1.12, 2.8), V(0, 1.52, 3.05), 0.008, 'steel'); b.blob(0.05, 0.07, 0.06, 0xb0202a, 0, 1.92, 7.2);
    b.strut(V(0, 0.08, 6.85), V(0, -0.22, 7.2), 0.028, 'steel', 1.6); b.wheel(0, -0.26, 7.26, 0.15, black);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.07, 0.05, 'inside', s * 0.25, 0.05, 0.09);
      b.strut(V(s * 0.42, -0.56, 1.7), V(s * 1.12, -1.32, 1.55), 0.038, white, 3.2); b.wheel(s * 1.22, -1.36, 1.55, 0.32, white);
      b.on(s); b.strut(V(s * 0.52, -0.42, 2.4), b.at(0, s, 2.75, 0.35, false), 0.038, white, 2.2); b.on(0); tipLight(b, s, 5.4, 0.2);
    }
  },
};
