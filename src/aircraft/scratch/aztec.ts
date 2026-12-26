import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, seams, sharp, sixPod, spinner, straight, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Piper PA-23 Aztec (1959; the PA-23 first flew in 1952): 11.34 m span, 9.52 m long. A thick
 * Cub-like wing the same width all along, a pointed nose, and room for six people and
 * everything they own. The colours follow a photograph of N13987.
 */
const POST = 8.75, METAL = 1.6, ENG = 1.78, LOW = -0.4, RISE = 0.087, ENGY = LOW + ENG * RISE + 0.14;
const WHITE = '#f0f3f0', TEAL = '#3aa892', DEEP = '#1c4f55';
const white = 0xf0f3f0, shade = 0xdce3e0, teal = 0x3aa892, deep = 0x1c4f55, WINDOW = 0x2a383f;
const body = sections([
  oval(0, 0.05, -0.18, -0.28), oval(0.5, 0.29, 0.02, -0.44, -0.2), oval(1.5, 0.5, 0.28, -0.55, -0.1, 2.1, 2.4), oval(2.2, 0.6, 0.4, -0.58, -0.04, 2.3, 2.8), oval(2.95, 0.64, 0.92, -0.6, 0.02, 2.4, 3), oval(3.7, 0.64, 1.02, -0.6, 0.04, 2.4, 3), oval(4.9, 0.56, 0.86, -0.5, 0.08, 2.4, 3), oval(6.6, 0.34, 0.62, -0.2, 0.16, 2.3, 2.7), oval(POST, 0.06, 0.47, 0.12, 0.3),
]);
const LINES: Stripe[] = [
  { z0: 2.2, z1: 8.6, hi: (z) => 0.02 + Math.max(0, z - 5) * 0.012, lo: (z) => -0.06 + Math.max(0, z - 5) * 0.018, color: deep },
];
const HULL: [number, number][] = [[0, teal], [0.5, teal], [1.5, teal], [2.2, white], [2.95, white], [3.7, shade], [4.9, white], [6.6, shade]];

export const AZTEC: Airframe = {
  key: 'aztec', insignia: 'star43', scale: 0.9, offset: V(0, 1.0, -3.9), body, post: POST, metal: [0, METAL], girth: 1.55, flex: true, civil: true, sealed: true,
  wings: [{ ...straight(1.88, 5.1, 5.67, 0.42, 0.34), y: LOW, le: 2.85, rise: RISE, ribs: ribsAt(0, 5.1, 0.42), thick: 0.14, camber: 0.028, spars: [0.26, 0.7], taut: true, aileron: { x0: 3.2, x1: 5.05, chord: 0.38 }, sheet: 2048 }],
  cockpit: { z: 3.1, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 8.75, y: 0.4, elev: sharp([0.06, 8.35], [1.9, 8.42], [1.98, 8.55], [1.98, 9.16], [0.06, 9.2]),
    ...sweptFin(8.62, 0.45, 0.33, [0.24, 2.15], [[6.5, 0.66], [7.6, 0.8], [8.68, 2.15]], [[9.52, 2.15], [9.0, 0.26]]),
  },
  retract: { x: 1.78, y: -1.25, z: 3.8, r: 0.27, top: -0.3, door: teal, leg: 0.055, third: { y: -1.26, z: 1.35, r: 0.24, top: -0.5 } },
  muzzles: [V(-3.0, -0.02, 2.6), V(3.0, -0.02, 2.6)],
  prop: { radius: 0.98, z: 1.62, x: ENG, y: ENGY, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 23, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: TEAL, r: 0.36 }); r.rect(2.6, -1.4, 5.0, -0.02, { c: WHITE, r: 0.36 }); }, under: (r) => r.base({ c: TEAL, r: 0.42 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(1, -3, 5.8, -0.1, { c: TEAL, r: 0.36 }); r.fill((c) => { c.moveTo(5.8, -0.1); c.lineTo(8.8, 0.02); c.lineTo(8.8, -3); c.lineTo(5.8, -3); }, { c: TEAL, r: 0.36 }); seams(r, [2.25, 5.3], []); stripes(r, LINES); r.text('N23BM', 5.75, 0.24, 0.26, DEEP); },
    metal: (r) => { r.base({ c: TEAL, r: 0.36 }); seams(r, [0.8], []); },
    vert: (r) => { r.base({ c: TEAL, r: 0.36 }); r.text('AZTEC', 8.42, 1.3, 0.22, DEEP); }, horiz: (r) => r.base({ c: TEAL, r: 0.36 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [teal, 0x349a86, teal, white, shade, white, teal], under: teal, tailplane: teal, fin: teal, rudder: [0x349a86] },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.19, 0.42, 0.1), 'alu', 0, p);
    b.facets([...pane(body, 2.26, 2.92, 0.05, 0.9), ...pane(body, 3.0, 3.5, 0.76, 1.16), ...pane(body, 3.6, 4.2, 0.78, 1.16), ...pane(body, 4.3, 4.86, 0.78, 1.14)], WINDOW);
    b.strut(V(0, 1.0, 4.0), V(0, 1.38, 4.25), 0.01, 'steel'); b.strut(V(0, 0.84, 5.2), V(0, 1.18, 5.45), 0.01, 'steel'); b.blob(0.05, 0.07, 0.06, 0xb0202a, 0, 2.2, 9.3);
    for (const s of [-1, 1] as const) {
      b.on(s); const x = s * ENG;
      sixPod(b, x, ENGY, 1.7, 3.5, teal, 1.04);
      b.strut(V(x + 0.25, ENGY - 0.34, 2.9), V(x + 0.25, ENGY - 0.4, 3.9), 0.07, 0x8d9290, 1.4); // the long exhaust under each nacelle
      b.on(0); tipLight(b, s, 5.45, 0.3, 1.1);
    }
  },
};
