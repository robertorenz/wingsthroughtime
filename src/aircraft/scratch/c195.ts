import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, ring, seams, spinner, stripeArt, stripes, tapered, tipLight, type Stripe } from './parts';

/**
 * Cessna 195 Businessliner (1947): 11.02 m span, 8.33 m long. The last Cessna with a round
 * engine: a fat polished cowl, a wing with no struts at all, and an interior like a good
 * motor car. After Cessna's drawing and a photograph of G-BTBJ.
 */
const POST = 7.6, COWL = 1.25;
const CREAM = '#f1ecdc', WINE = '#6d1d2c';
const cream = 0xf1ecdc, shade = 0xe0dac8, wine = 0x6d1d2c, WINDOW = 0x2a363c;
const body = sections([
  ring(0, 0.47), ring(0.14, 0.555), ring(0.6, 0.58), ring(COWL, 0.575), oval(1.45, 0.58, 0.58, -0.6, 0, 2.2), oval(2.05, 0.61, 0.94, -0.64, 0.04, 2.3, 2.4), oval(2.8, 0.61, 1.06, -0.64, 0.06, 2.3, 2.4), oval(3.9, 0.56, 1.0, -0.56, 0.08, 2.3, 2.4), oval(5.0, 0.42, 0.76, -0.4, 0.1, 2.2), oval(6.4, 0.22, 0.54, -0.14, 0.18), oval(POST, 0.05, 0.4, 0.1, 0.25),
]);
const W = tapered({ root: 2.22, tipChord: 1.3, tip: 5.51, last: 4.75, sweep: 0.015, round: 0.38 });
const LINES: Stripe[] = [
  { z0: COWL, z1: 4.6, hi: (z) => 0.2 - (z - COWL) * 0.07, lo: (z) => 0.02 - (z - COWL) * 0.028, color: wine },
  { z0: COWL, z1: 7.2, hi: (z) => -0.06 - Math.max(0, 4 - z) * 0.02 + Math.max(0, z - 4) * 0.02, lo: (z) => -0.11 - Math.max(0, 4 - z) * 0.02 + Math.max(0, z - 4) * 0.025, color: wine },
  { z0: COWL, z1: 6.2, hi: (z) => -0.19 + Math.max(0, z - 4) * 0.03, lo: (z) => -0.23 + Math.max(0, z - 4) * 0.03, color: wine },
];
const HULL: [number, number][] = [[0, wine], [0.14, wine], [0.6, wine], [COWL, cream], [1.45, cream], [2.05, cream], [2.8, shade], [3.9, cream], [5.0, shade], [6.4, cream]];

export const C195: Airframe = {
  key: 'c195', insignia: 'star43', scale: 0.92, offset: V(0, 1.05, -3.1), body, post: POST, metal: [0, COWL], girth: 1.55, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: 0.98, le: 1.7, ribs: ribsAt(0, 4.75, 0.42), rise: 0.004, thick: 0.14, camber: 0.018, spars: [0.28, 0.7], taut: true, split: true, aileron: { x0: 3.0, x1: 4.9, chord: 0.32 }, sheet: 2048 }],
  cockpit: { z: 2.3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.4, y: 0.3, rudderY: 0.25,
    stab: [[0.04, 6.6, 1], [0.9, 6.66], [1.4, 6.88], [1.6, 7.2], [1.62, 7.385, 1], [0.04, 7.385, 1]], elev: [[0.1, 7.415, 1], [1.62, 7.415, 1], [1.54, 7.72], [1.1, 7.9], [0.14, 7.88, 1]],
    fin: [[5.4, 0.6, 1], [6.3, 0.78], [6.75, 1.2], [7.1, 1.62], [7.35, 1.76], [7.588, 1.78, 1], [7.588, 0.1, 1]],
    rudder: [[7.612, 0.04, 1], [7.612, 1.78, 1], [7.82, 1.7], [8.0, 1.3], [8.03, 0.6], [7.88, 0.08]],
  },
  muzzles: [V(-1.7, 0.95, 1.6), V(1.7, 0.95, 1.6)],
  prop: { radius: 1.16, z: -0.2, blades: 2, tip: 0xe0b32e },
  paint: {
    seed: 195, tape: [CREAM, CREAM],
    top: (r, _, side) => { r.base({ c: CREAM, r: 0.34 }); if (side > 0) r.text('N195BM', 3.2, -0.85, 0.6, WINE); }, under: (r, _, side) => { r.base({ c: CREAM, r: 0.4 }); if (side < 0) r.text('N195BM', 3.2, -0.85, 0.6, WINE); },
    flank: (r) => { r.base({ c: CREAM, r: 0.34 }); seams(r, [1.5, 4.4], []); stripes(r, LINES); r.rect(4.85, -0.18, 6.15, 0.13, { c: CREAM, r: 0.34 }); r.text('N195BM', 5.5, -0.02, 0.25, WINE); },
    metal: (r) => { r.base({ c: WINE, r: 0.28 }); seams(r, [0.62], []); },
    vert: (r) => { r.base({ c: CREAM, r: 0.34 }); for (let i = 0; i < 6; i++) r.rect(5.5, 0.62 + i * 0.075, 6.3 + i * 0.12, 0.655 + i * 0.075, { c: WINE, r: 0.35 }); r.text('Cessna', 7.1, 1.3, 0.17, WINE); },
    horiz: (r) => r.base({ c: CREAM, r: 0.34 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [cream, shade], under: shade, tailplane: cream, fin: cream, rudder: [shade] },
  fit: (b) => {
    b.radial(0.44, 7, 0.05); b.turned(spinner(0.19, 0.4, 0.12), 'alu', 0, b.props[0]);
    for (let i = 0; i < 7; i++) { const a = (i * Math.PI * 2) / 7 + Math.PI / 2; b.blob(0.075, 0.075, 0.17, wine, 0.55 * Math.cos(a), 0.55 * Math.sin(a), 0.42); } // bumps over the rocker boxes
    b.facets([...pane(body, 1.52, 2.0, 0.05, 1.0), ...pane(body, 2.12, 2.66, 0.92, 1.26), ...pane(body, 2.78, 3.24, 0.92, 1.26), ...pane(body, 3.36, 3.86, 0.94, 1.22)], WINDOW);
    b.strut(V(0.26, -0.55, 1.1), V(0.3, -0.76, 1.32), 0.05, 'steel'); b.strut(V(0, 1.12, 2.8), V(0, 1.55, 2.95), 0.008, 'steel');
    b.strut(V(0, 0.08, 7.3), V(0, -0.2, 7.62), 0.028, 'steel', 1.6); b.wheel(0, -0.24, 7.68, 0.13, cream);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.42, -0.5, 1.75), V(s * 1.14, -1.36, 1.55), 0.04, cream, 3.2); b.wheel(s * 1.22, -1.4, 1.55, 0.26, cream);
      tipLight(b, s, 5.2, 0.35);
    }
  },
};
