import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, sixPod, spinner, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Piper PA-34 Seneca (1971; first flew in 1967): 11.86 m span, 8.72 m long. A Cherokee Six with
 * an engine on each wing, propellers turning opposite ways, and the same plank of a wing.
 * After Piper's drawing and a photograph of N8455Z.
 */
const POST = 7.95, METAL = 1.5, ENG = 1.9, LOW = -0.4, RISE = 0.12, ENGY = LOW + ENG * RISE + 0.16;
const WHITE = '#f4f4f1', RED = '#c0272d', NAVY = '#1f2f5c';
const white = 0xf4f4f1, shade = 0xe0e3e3, red = 0xc0272d, navy = 0x1f2f5c, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.06, -0.08, -0.2), oval(0.45, 0.31, 0.1, -0.37, -0.13), oval(1.4, 0.5, 0.32, -0.5, -0.06, 2.2, 2.6), oval(1.95, 0.58, 0.42, -0.54, -0.02, 2.4, 3), oval(2.6, 0.62, 0.91, -0.55, 0.02, 2.6, 3.2), oval(3.2, 0.62, 0.97, -0.55, 0.04, 2.6, 3.2), oval(5.0, 0.55, 0.85, -0.44, 0.08, 2.6, 3), oval(6.4, 0.33, 0.64, -0.14, 0.2, 2.4, 2.8), oval(POST, 0.06, 0.47, 0.14, 0.3),
]);
const W = cranked([[0.3, 2.05], [1.15, 2.7], [5.93, 2.7]], [[0.3, 4.3], [5.93, 4.3]], 0.42);
const lift = (z: number): number => Math.max(0, z - 4) * 0.07;
const LINES: Stripe[] = [
  { z0: 0.4, z1: 7.8, hi: (z) => -0.02 + lift(z), lo: (z) => -0.1 + lift(z) * 0.75, color: red },
  { z0: 0.5, z1: 7.7, hi: (z) => -0.13 + lift(z) * 0.7, lo: (z) => -0.19 + lift(z) * 0.6, color: navy },
];
const HULL: [number, number][] = [[0, white], [0.45, white], [1.4, shade], [1.95, white], [2.6, white], [3.2, shade], [5.0, white], [6.4, shade]];

export const SENECA: Airframe = {
  key: 'seneca', insignia: 'star43', scale: 0.92, offset: V(0, 0.98, -3.5), body, post: POST, metal: [0, METAL], girth: 1.55, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: LOW, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.38, 0.74], taut: true, aileron: { x0: 3.4, x1: 5.75, chord: 0.32 }, sheet: 2048 }],
  cockpit: { z: 2.7, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 8.0, y: 0.36, elev: sharp([0.06, 7.68], [2.06, 7.68], [2.06, 8.44], [0.06, 8.44]),
    ...sweptFin(7.85, 0.4, 0.35, [0.22, 2.0], [[5.8, 0.74], [6.95, 0.86], [7.95, 2.0]], [[8.72, 2.0], [8.2, 0.24]]),
  },
  retract: { x: 1.75, y: -1.14, z: 3.75, r: 0.24, top: -0.35, door: white, leg: 0.05, third: { y: -1.16, z: 1.1, r: 0.2, top: -0.45 } },
  muzzles: [V(-3.1, 0.02, 2.5), V(3.1, 0.02, 2.5)],
  prop: { radius: 0.96, z: 1.1, x: ENG, y: ENGY, blades: 3, tip: 0xe9e6dc },
  paint: {
    seed: 34, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(5.6, -5, 7, 1, { c: RED, r: 0.35 }); }, under: (r) => r.base({ c: WHITE, r: 0.4 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [2.0, 5.3], []); stripes(r, LINES); r.text('N34BM', 5.7, 0.24, 0.2, NAVY); },
    metal: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [0.9], []); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.33 }); r.fill((c) => { c.moveTo(6.0, 0.5); c.lineTo(8.9, 1.32); c.lineTo(8.9, 0.84); c.lineTo(6.0, 0.36); }, { c: RED, r: 0.35 }); r.fill((c) => { c.moveTo(6.0, 0.3); c.lineTo(8.9, 0.78); c.lineTo(8.9, 0.6); c.lineTo(6.0, 0.2); }, { c: NAVY, r: 0.35 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, white, red], under: shade, tailplane: white, fin: red, rudder: [white] },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.19, 0.38, 0.1), 'alu', 0, p);
    b.facets([...pane(body, 1.98, 2.58, 0.05, 0.88), ...pane(body, 2.66, 3.1, 0.78, 1.16), ...pane(body, 3.24, 3.76, 0.8, 1.16), ...pane(body, 3.94, 4.46, 0.8, 1.16), ...pane(body, 4.64, 5.02, 0.82, 1.14)], WINDOW);
    b.strut(V(0, 0.94, 3.7), V(0, 1.28, 3.95), 0.01, 'steel'); b.strut(V(0, 0.86, 5.0), V(0, 1.14, 5.2), 0.01, 'steel'); b.blob(0.05, 0.07, 0.06, 0xb0202a, 0, 2.05, 8.5);
    b.box(0.18, 0.1, 0.03, 'inside', 0, -0.34, 0.5);
    for (const s of [-1, 1] as const) {
      b.on(s); const x = s * ENG;
      sixPod(b, x, ENGY, 1.18, 3.7, white, 0.98);
      for (const q of [-1, 1]) b.box(0.02, 0.05, 1.5, red, x + q * 0.455, ENGY - 0.02, 2.5);
      b.on(0); tipLight(b, s, 5.86, 0.15, 1.1);
    }
  },
};
