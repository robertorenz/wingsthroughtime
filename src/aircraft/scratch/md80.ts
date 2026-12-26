import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, jetPod, oval, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * McDonnell Douglas MD-80 (1980): 32.9 m span, 45 m long. The "Mad Dog": a DC-9
 * stretched until the wing seems to belong to the back half, engines on the
 * tail, a T-tail on top, and bare metal polished until it shines.
 */
const POST = 40.4, Y = -1.2, RISE = 0.055, LE = 17.9, SLOPE = 0.5, TIP = 16.43, POD = 2.72, HIGH = 0.62;
const METAL = { c: '#c3cacd', r: 0.24, m: 0.55 }, NAVY = '#1f3a63', RED = '#c2362a', WHITE = '#f2f1ec';
const metal = 0xcad0d3, shade = 0xb4bcc1, navy = 0x1f3a63, red = 0xc2362a, white = 0xf2f1ec, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.1, -0.56, -0.8, -0.68), oval(0.7, 0.7, 0.02, -1.24, -0.58), oval(1.9, 1.18, 0.76, -1.6, -0.36), oval(3.2, 1.5, 1.56, -1.76, -0.14), oval(5, 1.67, 1.76, -1.82, 0),
  oval(29.5, 1.67, 1.76, -1.8, 0), oval(34.5, 1.36, 1.74, -1.0, 0.4), oval(38, 0.8, 1.6, 0.1, 0.85), oval(POST, 0.12, 1.3, 0.86, 1.08),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [15.9, lead(15.9)], [TIP, lead(TIP) + 0.5]], [[0, 25.6], [5.0, 25.8], [15.9, 27.5], [TIP, 27.7]], 1.1);
const LINES: Stripe[] = [
  { z0: 1.2, z1: 39.4, hi: (z) => 0.12 + Math.max(0, z - 30) * 0.05, lo: (z) => -0.12 + Math.max(0, z - 30) * 0.055, color: navy },
  { z0: 1.2, z1: 39.0, hi: (z) => -0.12 + Math.max(0, z - 30) * 0.055, lo: (z) => -0.28 + Math.max(0, z - 30) * 0.06, color: white },
  { z0: 1.2, z1: 38.6, hi: (z) => -0.28 + Math.max(0, z - 30) * 0.06, lo: (z) => -0.52 + Math.max(0, z - 30) * 0.065, color: red },
];
const HULL: [number, number][] = [[0, metal], [0.7, metal], [1.9, shade], [3.2, metal], [5, shade], [11, metal], [17, shade], [23, metal], [29.5, shade], [34.5, metal], [38, shade]];

export const MD80: Airframe = {
  key: 'md80', insignia: 'star43', scale: 0.32, offset: V(0, 0.68, -7.2), body, post: POST, metal: [0, 1.4], girth: 3.0, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.11, camber: 0.009, spars: [0.2, 0.7], taut: true, split: true, cuts: [2.0, ...W.cuts], aileron: { x0: 11.4, x1: 15.6, chord: 0.55 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 42.6, y: 6.1, rudderY: 1.9, post: 40.5, rake: 0.42, thick: 0.28,
    elev: sharp([0.1, 40.2], [5.85, 43.3], [6.1, 44.4], [5.85, 44.7], [0.1, 43.2]),
    fin: sharp([32.6, 1.6], [35.0, 2.5], [39.4, 6.1], [43.0, 6.1], [40.45, 1.85], [40.45, 1.2], [32.6, 1.2]),
    rudder: sharp([40.55, 1.95], [42.35, 5.8], [43.6, 5.8], [42.3, 1.95]),
  },
  retract: { x: 2.54, y: -2.75, z: 24.4, r: 0.56, top: -1.1, door: shade, leg: 0.15, third: { y: -2.8, z: 3.6, r: 0.36, top: -1.4 } },
  muzzles: [V(-2.4, -1.1, 18), V(2.4, -1.1, 18)],
  paint: {
    seed: 80, tape: ['#c3cacd', '#c3cacd'],
    top: (r, w) => {
      r.base({ c: '#c0c7cb', r: 0.36, m: 0.35 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.05], [0.7, 0.06]] as const) r.line((c) => { for (const x of [2.0, 5.0, 15.6]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [5.0, 8.4, 11.2]) r.line((c) => { c.moveTo(x, at(x, 0.7)); c.lineTo(x, at(x, 1)); }, 0.06, { c: 'rgba(20,24,28,0.4)' });
    },
    under: (r) => r.base({ c: '#b7bfc3', r: 0.4, m: 0.35 }),
    flank: (r) => {
      r.base(METAL);
      stripes(r, LINES);
      seams(r, [7.5, 12, 16.5, 21, 25.5, 30, 34], [-0.9]);
      r.text('WINGS THROUGH TIME', 12.6, 1.32, 0.62, NAVY);
      for (const z of [4.7, 28.6]) r.line((c) => c.rect(z, -0.62, 0.84, 1.75), 0.05, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base(METAL); stripes(r, LINES); seams(r, [1.3], []); },
    vert: (r) => {
      r.base(METAL);
      const wing = (v: number, c: string): void => r.fill((k) => { k.moveTo(37.8, v); k.quadraticCurveTo(40, v + 0.5, 42.6, v + 1.7); k.quadraticCurveTo(40.4, v + 1.0, 37.4, v + 0.55); }, { c, r: 0.35 });
      wing(2.4, RED); wing(3.1, WHITE); wing(3.8, NAVY); // three feathers
    },
    horiz: (r) => { r.base({ c: '#c0c7cb', r: 0.36, m: 0.35 }); r.line((c) => { c.moveTo(0.3, -42.4); c.lineTo(5.8, -44.1); }, 0.06, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, belly: shade, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.map((l) => ({ ...l, z0: 1.9 }))),
    wing: [0xc7ced2, 0xb8c0c4], under: shade, tailplane: 0xc7ced2, fin: metal, rudder: [navy],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 1.95, 2.75, 0.04, 0.42), ...pane(body, 2.02, 2.85, 0.48, 0.86), ...pane(body, 2.3, 3.1, 0.93, 1.2), ...pane(body, 2.3, 2.7, 0.24, 0.5, 1),
      ...Array.from({ length: 34 }, (_, i) => pane(body, 6.2 + i * 0.7, 6.48 + i * 0.7, 1.16, 1.34, 1)).flat(),
    ], WINDOW);
    b.fairing([oval(17.0, 0.6, -1.3, -1.86, -1.6), oval(19.6, 1.75, -0.7, -2.12, -1.4), oval(25.8, 1.75, -0.7, -2.12, -1.4), oval(29, 0.6, -1.2, -1.8, -1.5)], shade);
    b.fairing([oval(39.6, 0.32, 1.36, 0.62, 1.0), oval(40.6, 0.22, 1.3, 0.8, 1.04, 4), oval(41.6, 0.05, 1.2, 0.92, 1.06, 4)], metal); // the flat "screwdriver" tail
    b.blob(0.24, 0.24, 1.9, metal, 0, 6.15, 41.7);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 1.3, 0.5, 33.4), V(s * 2.2, HIGH, 33.4), 0.14, metal, 11);
      jetPod(b, s * POD, HIGH, 30.0, 6.2, 0.74, metal);
      b.rod(0.69, 0.22, 'alu', 'z', s * POD, HIGH, 30.15, 0.66);
      b.strut(V(s * 1.25, -0.5, 7.2), V(s * 1.9, -0.72, 7.8), 0.05, metal, 8); // little strakes by the nose
      b.on(s);
      for (const x of [3.4, 7.0, 10.4]) { const p = b.at(0, s, x, 0.88, false); b.blob(0.13, 0.18, 1.0, 0xb8c0c4, p.x, p.y - 0.13, p.z); }
      const p = b.at(0, s, 16.0, 0.14, true);
      b.blob(0.12, 0.1, 0.24, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
