import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, jetPod, oval, pane, seams, sharp, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Cessna Citation I (1971; first flew in 1969): 14.35 m span, 13.26 m long. The jet for people
 * used to flying themselves: wings with no sweep at all, two quiet fans high on the tail, and
 * a tailplane tilted up out of their way. After photographs of OH-CIT and EC-INJ.
 */
const POST = 11.95, METAL = 2.0;
const WHITE = '#f4f4f2', NAVY = '#27346b', RED = '#b3262e';
const white = 0xf4f4f2, shade = 0xdfe3e4, navy = 0x27346b, red = 0xb3262e, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.05, -0.24, -0.36), oval(0.6, 0.34, 0.0, -0.56, -0.27), oval(METAL, 0.62, 0.35, -0.73, -0.16), oval(2.7, 0.72, 0.47, -0.78, -0.1, 2.1), oval(3.4, 0.78, 0.92, -0.8, 0, 2.1), oval(4.2, 0.8, 1.0, -0.8, 0.02, 2.1), oval(7.6, 0.8, 0.99, -0.78, 0.04, 2.1), oval(9.6, 0.55, 0.9, -0.4, 0.22, 2.1), oval(11.1, 0.28, 0.76, 0.0, 0.36), oval(POST, 0.1, 0.66, 0.24, 0.45),
]);
const W = cranked([[0, 5.15], [1.4, 5.3], [7.175, 6.02]], [[0, 7.95], [1.4, 7.85], [7.175, 7.05]], 0.5);
const kick = (z: number): number => Math.max(0, z - 8.4) * 0.12;
const LINES: Stripe[] = [
  { z0: 0.5, z1: 11.7, hi: (z) => -0.2 + kick(z), lo: (z) => -0.31 + kick(z), color: navy },
  { z0: 0.7, z1: 11.6, hi: (z) => -0.35 + kick(z), lo: (z) => -0.41 + kick(z), color: red },
];
const HULL: [number, number][] = [[0, white], [0.6, white], [METAL, shade], [2.7, white], [3.4, white], [4.2, shade], [7.6, white], [9.6, shade], [11.1, white]];

export const CITATION: Airframe = {
  key: 'citation', insignia: 'star43', scale: 0.78, offset: V(0, 1.05, -5.4), body, post: POST, metal: [0, METAL], girth: 1.65, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: -0.58, rise: 0.07, thick: 0.14, camber: 0.012, spars: [0.26, 0.7], taut: true, aileron: { x0: 4.6, x1: 6.9, chord: 0.34 }, sheet: 2048 }],
  cockpit: { z: 3.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 12.0, y: 0.72, droop: -0.157, thick: 0.12, stab: sharp([0.05, 11.05], [2.8, 11.5], [2.86, 11.98], [0.05, 11.98]), elev: sharp([0.2, 12.02], [2.86, 12.02], [2.8, 12.3], [0.2, 12.5]),
    ...sweptFin(11.95, 0.7, 0.33, [0.4, 3.12], [[8.9, 0.94], [10.4, 1.2], [12.0, 3.12]], [[13.24, 3.12], [12.6, 0.44]]),
  },
  retract: { x: 1.9, y: -1.4, z: 7.0, r: 0.28, top: -0.5, door: white, leg: 0.06, third: { y: -1.42, z: 1.9, r: 0.22, top: -0.6 } },
  muzzles: [V(-2.6, -0.42, 5.4), V(2.6, -0.42, 5.4)],
  paint: {
    seed: 500, tape: [WHITE, WHITE],
    top: (r) => r.base({ c: WHITE, r: 0.3 }), under: (r) => r.base({ c: WHITE, r: 0.38 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [2.75, 4.35, 5.1, 9.3], []); stripes(r, LINES); r.text('N500BM', 10.0, 0.06, 0.26, NAVY); },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [0.9], []); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.3 }); [NAVY, RED, NAVY].forEach((c, i) => r.fill((k) => { const x = 11.95 + i * 0.36; k.moveTo(x, 2.55); k.lineTo(x + 0.28, 2.55); k.lineTo(x + 0.52, 3.2); k.lineTo(x + 0.24, 3.2); }, { c, r: 0.35 })); r.text('CITATION', 11.6, 1.5, 0.2, NAVY); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.33 }); },
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [navy] },
  fit: (b) => {
    b.facets([...pane(body, 2.78, 3.36, 0.05, 0.6), ...pane(body, 2.86, 3.42, 0.68, 1.1), ...pane(body, 3.54, 3.94, 0.82, 1.14), ...[0, 1, 2, 3].flatMap((i) => pane(body, 4.62 + i * 0.68, 4.98 + i * 0.68, 0.9, 1.18))], WINDOW);
    b.strut(V(0, 0.98, 5.6), V(0, 1.38, 5.85), 0.014, white, 5); b.blob(0.06, 0.07, 0.07, 0xb0202a, 0, 3.17, 13.0);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.55, 0.5, 8.9), V(s * 1.0, 0.62, 8.9), 0.1, white, 9);
      jetPod(b, s * 1.22, 0.64, 7.7, 2.45, 0.42, white);
      b.rod(0.42, 0.1, 'alu', 'z', s * 1.22, 0.64, 7.78, 0.37);
      for (const [z, c] of [[8.5, navy], [8.72, red], [8.94, navy]]) b.rod(0.425, 0.16, c, 'z', s * 1.22, 0.64, z);
      tipLight(b, s, 7.1, 0.2, 1.2);
    }
  },
};
