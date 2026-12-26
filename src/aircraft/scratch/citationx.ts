import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, jetPod, oval, pane, seams, sharp, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Cessna Citation X (1996; first flew in 1993): 19.4 m span, 22 m long. Wings swept back 37
 * degrees and two enormous engines, to carry a dozen people at more than nine tenths of the
 * speed of sound. After photographs of N975QS and a parked one in Germany.
 */
const POST = 19.3, METAL = 2.4, HIGH = 0.72;
const WHITE = '#f5f5f3', INK = '#23282d';
const white = 0xf5f5f3, shade = 0xe0e4e5, ink = 0x23282d, wine = 0x7c1f2b, WINDOW = 0x1a2228;
const body = sections([
  oval(0, 0.06, -0.34, -0.5), oval(0.7, 0.42, -0.06, -0.76, -0.4), oval(METAL, 0.78, 0.38, -0.92, -0.24), oval(3.3, 0.88, 0.56, -0.96, -0.12), oval(4.2, 0.92, 0.98, -0.96, 0), oval(5.2, 0.94, 1.06, -0.96, 0.02), oval(13.4, 0.94, 1.04, -0.94, 0.04), oval(16.2, 0.64, 0.94, -0.42, 0.24), oval(18.2, 0.32, 0.8, 0.08, 0.44), oval(POST, 0.12, 0.7, 0.34, 0.52),
]);
const W = cranked([[0, 7.9], [1.0, 8.5], [2.2, 10.0], [9.7, 15.65]], [[0, 14.3], [2.7, 14.0], [9.7, 16.75]], 0.6);
const kick = (z: number): number => Math.max(0, z - 12.5) * 0.09;
const LINES: Stripe[] = [
  { z0: 0.8, z1: 18.9, hi: (z) => -0.06 + kick(z), lo: (z) => -0.17 + kick(z), color: ink },
  { z0: 1.0, z1: 18.7, hi: (z) => -0.22 + kick(z), lo: (z) => -0.3 + kick(z), color: wine },
];
const HULL: [number, number][] = [[0, white], [0.7, white], [METAL, shade], [3.3, white], [4.2, white], [5.2, shade], [9, white], [13.4, shade], [16.2, white], [18.2, shade]];

export const CITATIONX: Airframe = {
  key: 'citationx', insignia: 'star43', scale: 0.62, offset: V(0, 1.15, -9), body, post: POST, metal: [0, METAL], girth: 1.8, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: -0.72, rise: 0.05, thick: 0.1, camber: 0.008, spars: [0.24, 0.7], taut: true, aileron: { x0: 6.6, x1: 9.2, chord: 0.3 }, sheet: 2048 }],
  cockpit: { z: 4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 20.7, y: 4.16, thick: 0.16, elev: sharp([0, 19.3], [3.9, 21.35], [3.95, 22.0], [0, 20.95]),
    ...sweptFin(18.35, 0.8, 0.52, [0.5, 4.12], [[14.6, 0.98], [16.6, 1.35], [18.9, 4.12]], [[21.05, 4.12], [19.15, 0.55]]),
  },
  retract: { x: 1.55, y: -1.75, z: 12.2, r: 0.34, top: -0.7, door: white, leg: 0.08, third: { y: -1.78, z: 2.9, r: 0.26, top: -0.7 }, more: [{ x: 1.55, y: -1.75, z: 12.95, r: 0.34, top: -0.7 }] },
  muzzles: [V(-3.4, -0.5, 10.6), V(3.4, -0.5, 10.6)],
  paint: {
    seed: 750, tape: [WHITE, WHITE],
    top: (r) => r.base({ c: WHITE, r: 0.28 }), under: (r) => r.base({ c: WHITE, r: 0.36 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.28 }); seams(r, [3.4, 5.35, 6.1, 13.2], []); stripes(r, LINES); },
    metal: (r) => { r.base({ c: WHITE, r: 0.28 }); seams(r, [1.0], []); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.28 }); r.text('N750BM', 18.2, 2.0, 0.4, INK); }, horiz: (r) => r.base({ c: WHITE, r: 0.3 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [shade] },
  fit: (b) => {
    b.facets([...pane(body, 3.38, 4.1, 0.05, 0.58), ...pane(body, 3.48, 4.2, 0.66, 1.08), ...pane(body, 4.32, 4.7, 0.8, 1.08), ...[0, 1, 2, 3, 4, 5].flatMap((i) => pane(body, 6.5 + i * 0.95, 6.94 + i * 0.95, 0.9, 1.17))], WINDOW);
    b.fairing([oval(7.2, 0.1, -0.86, -0.96), oval(8.6, 0.85, -0.5, -1.2, -0.8), oval(12.5, 0.95, -0.45, -1.22, -0.8), oval(14.8, 0.1, -0.7, -0.84)], white); // wing passes under the cabin floor
    b.blob(0.2, 0.17, 0.95, white, 0, 4.16, 20.4); b.blob(0.06, 0.06, 0.09, 0xb0202a, 0, 4.36, 20.2);
    b.strut(V(0, 1.04, 7.0), V(0, 1.45, 7.35), 0.018, white, 5); b.strut(V(0, 1.03, 10.4), V(0, 1.4, 10.7), 0.018, white, 5);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.7, 0.62, 15.0), V(s * 1.2, HIGH, 15.0), 0.13, white, 10);
      jetPod(b, s * 1.76, HIGH, 12.7, 3.9, 0.72, white);
      b.rod(0.71, 0.16, 'alu', 'z', s * 1.76, HIGH, 12.82, 0.63);
      b.on(s); const p = b.at(0, s, 9.62, 0.5, true); b.box(0.04, 0.05, 1.0, ink, p.x + s * 0.06, p.y, p.z); b.on(0);
      tipLight(b, s, 9.6, 0.2, 1.5);
    }
  },
};
