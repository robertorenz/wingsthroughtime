import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, spinner, stripeArt, stripes, type Stripe } from './parts';

/**
 * Piper PA-60-700P Aerostar (first flew 1966; built from 1967): 11.2 m span, 10.6 m
 * long. A needle nose, a thin straight wing through the middle of the body, two
 * flat sixes level with the cabin, and three swept tail surfaces cut alike.
 */
const POST = 10.0, ENG = 1.95, METAL = 1.6, MID = -0.06, RISE = 0.035;
const WHITE = '#f3f3ef', PINE = '#1f5a48', AMBER = '#d08a2e';
const paint = 0xf3f3ef, shade = 0xe0e3e1, pine = 0x1f5a48, amber = 0xd08a2e, WINDOW = 0x222d35;
const body = sections([
  { z: 0, w: 0.04, top: -0.14, mid: -0.18, bot: -0.22, kt: 2, kb: 2 },
  { z: 0.35, w: 0.2, top: 0, mid: -0.17, bot: -0.36, kt: 2, kb: 2 },
  { z: 1.1, w: 0.41, top: 0.2, mid: -0.12, bot: -0.52, kt: 2, kb: 2.1 },
  { z: 1.9, w: 0.55, top: 0.36, mid: -0.06, bot: -0.62, kt: 2.1, kb: 2.2 },
  { z: 2.75, w: 0.62, top: 0.74, mid: 0, bot: -0.66, kt: 2.1, kb: 2.2 },
  { z: 3.5, w: 0.63, top: 0.79, mid: 0.02, bot: -0.66, kt: 2.1, kb: 2.2 },
  { z: 5.6, w: 0.6, top: 0.75, mid: 0.04, bot: -0.6, kt: 2.1, kb: 2.2 },
  { z: 7.6, w: 0.4, top: 0.6, mid: 0.1, bot: -0.36, kt: 2, kb: 2.1 },
  { z: 9.2, w: 0.2, top: 0.44, mid: 0.17, bot: -0.08, kt: 2, kb: 2 },
  { z: POST, w: 0.07, top: 0.34, mid: 0.21, bot: 0.08, kt: 2, kb: 2 },
]);
const W = cranked([[0, 4.2], [5.59, 4.42]], [[0, 6.3], [5.59, 5.36]], 0.4);
const lift = (z: number): number => Math.max(0, z - 5.5) * 0.06;
const LINES: Stripe[] = [
  { z0: 0.4, z1: 9.8, hi: (z) => -0.08 + lift(z), lo: (z) => -0.24 + lift(z) * 1.5, color: pine },
  { z0: 0.6, z1: 9.6, hi: (z) => -0.28 + lift(z) * 1.6, lo: (z) => -0.33 + lift(z) * 1.7, color: amber },
];
const HULL: [number, number][] = [[0, paint], [0.35, paint], [1.1, shade], [1.9, paint], [2.75, paint], [3.5, shade], [5.6, paint], [7.6, shade], [9.2, paint]];

export const AEROSTAR: Airframe = {
  key: 'aerostar', insignia: 'star43', scale: 0.95, offset: V(0, 0.85, -4.3), body, post: POST, metal: [0, METAL], girth: 1.35, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: MID, rise: RISE, thick: 0.13, camber: 0.012, spars: [0.25, 0.7], taut: true,
    aileron: { x0: 3.6, x1: 5.3, chord: 0.26 }, sheet: 2048,
  }],
  cockpit: { z: 2.7, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 10.02, y: 0.2, rudderY: 0.5, post: 9.75, rake: 0.36, thick: 0.1,
    stab: sharp([0.04, 8.75], [2.1, 9.68], [2.18, 9.99], [0.04, 9.99]),
    elev: sharp([0.12, 10.05], [2.18, 10.05], [2.14, 10.3], [0.12, 10.5]),
    fin: sharp([7.5, 0.56], [8.55, 0.72], [9.75, 2.3], [10.36, 2.3], [9.73, 0.4], [9.4, 0.3]),
    rudder: sharp([9.755, 0.45], [10.385, 2.24], [10.66, 2.24], [10.3, 0.45]),
  },
  retract: { x: 1.5, y: -1.07, z: 5.25, r: 0.25, top: -0.1, door: paint, leg: 0.05, third: { y: -1.12, z: 1.65, r: 0.2, top: -0.45 } },
  muzzles: [V(-3.0, 0.02, 4.2), V(3.0, 0.02, 4.2)],
  prop: { radius: 0.99, z: 3.12, x: ENG, y: MID + ENG * RISE, blades: 3, tip: 0xd08a2e },
  paint: {
    seed: 60, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(5.05, -8, 7, 0, { c: PINE, r: 0.35 }); r.rect(4.93, -8, 5.0, 0, { c: AMBER, r: 0.35 }); },
    under: (r) => r.base({ c: WHITE, r: 0.4 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [6.4, 8.3], []); stripes(r, LINES); r.text('N60WT', 7.05, 0.3, 0.24, PINE); },
    metal: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [0.6], []); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.33 });
      r.rect(7, 1.35, 12, 4, { c: PINE, r: 0.35 });
      r.rect(7, 1.22, 12, 1.29, { c: AMBER, r: 0.35 });
      r.text('AEROSTAR', 9.75, 1.02, 0.17, PINE);
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [paint, shade, paint, shade, paint, shade, paint, pine], under: shade, tailplane: paint, fin: pine, rudder: [pine],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.19, 0.42, 0.1), 'alu', 0, p);
    b.facets([
      ...pane(body, 1.98, 2.7, 0.04, 0.62), ...pane(body, 2.12, 2.78, 0.7, 1.12), // one-piece windscreen, split by a post
      ...pane(body, 2.9, 3.42, 0.76, 1.2), ...pane(body, 3.56, 4.12, 0.8, 1.2), ...pane(body, 4.28, 4.84, 0.8, 1.2), ...pane(body, 4.98, 5.38, 0.84, 1.18),
    ], WINDOW);
    b.strut(V(0, 0.76, 4.6), V(0, 1.06, 4.8), 0.012, 'steel');
    b.strut(V(0, 0.7, 6.2), V(0, 0.95, 6.35), 0.014, paint, 5);
    b.blob(0.05, 0.05, 0.08, 0xb0202a, 0, 2.36, 10.1);
    b.strut(V(0, -0.2, 0.9), V(0, -0.62, 1.0), 0.012, 'steel');
    for (const s of [-1, 1] as const) {
      b.on(s);
      const x = s * ENG, y = MID + ENG * RISE;
      const n = (z: number, w: number, up: number, down: number) => ({ z, w, top: y + up, mid: y, bot: y - down, kt: 2.5, kb: 2.5 });
      b.fairing([n(3.22, 0.22, 0.19, 0.21), n(3.34, 0.41, 0.25, 0.29), n(4.0, 0.47, 0.3, 0.34), n(5.2, 0.43, 0.27, 0.3), n(6.2, 0.26, 0.15, 0.18), n(7.0, 0.04, 0.03, 0.04)], paint, x);
      for (const q of [-1, 1]) b.box(0.17, 0.13, 0.05, 'inside', x + q * 0.27, y + 0.02, 3.3); // cooling air
      b.box(0.02, 0.05, 1.5, pine, x + 0.462, y + 0.02, 4.35);
      b.box(0.02, 0.05, 1.5, pine, x - 0.462, y + 0.02, 4.35);
      b.strut(V(x + s * 0.2, y - 0.28, 4.9), V(x + s * 0.2, y - 0.42, 5.15), 0.05, 'steel'); // turbocharger exhaust
      const p = b.at(0, s, 5.5, 0.12, true);
      b.blob(0.05, 0.04, 0.11, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.04, p.z);
      b.on(0);
    }
  },
};
