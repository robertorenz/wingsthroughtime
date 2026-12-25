import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, oval, pane, ring, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * McDonnell Douglas DC-10-30 (1972; the first flew in 1970): 50.4 m span,
 * 55.4 m long. A wide body on two engines, with the third in a tube straight
 * through the fin, and an extra leg under the middle to carry the weight.
 */
const POST = 50.8, Y = -1.9, RISE = 0.085, ENG = 8.05, LE = 18.2, SLOPE = 0.75, TIP = 25.2, HIGH = 4.72;
const CREAM = '#f4efe2', ORANGE = '#d9691f', MUSTARD = '#e0a92f', BROWN = '#6b3a20', BARE = '#bcc3c7';
const cream = 0xf4efe2, shade = 0xe4dfd1, orange = 0xd9691f, mustard = 0xe0a92f, brown = 0x6b3a20, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.2, -0.95, -1.4, -1.18), oval(0.9, 1.25, -0.05, -2.15, -0.98), oval(2.8, 2.15, 1.5, -2.72, -0.5), oval(5.6, 2.8, 2.65, -2.96, -0.12),
  oval(9, 3.01, 3.0, -3.01, 0), oval(36.5, 3.01, 3.02, -2.98, 0), oval(43, 2.4, 2.95, -1.7, 0.55), oval(48, 1.3, 2.55, 0, 1.25), oval(POST, 0.3, 2.05, 1.2, 1.62),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [24.4, lead(24.4)], [TIP, lead(TIP) + 0.7]], [[0, 31.4], [9.0, 32.2], [24.4, 39.2], [TIP, 39.6]], 1.6);
const lift = (z: number): number => Math.max(0, (z - 34) / 14) ** 2 * 1.4;
const band = (hi: number, lo: number, color: number, z0: number): Stripe => ({ z0, z1: 49.6, hi: (z) => hi + lift(z), lo: (z) => lo + lift(z), color });
const LINES: Stripe[] = [band(0.98, 0.3, mustard, 1.6), band(0.3, -0.38, orange, 1.2), band(-0.38, -1.06, brown, 1.0)];
const HULL: [number, number][] = [[0, cream], [0.9, cream], [2.8, shade], [5.6, cream], [9, cream], [15, shade], [21, cream], [27, shade], [32, cream], [36.5, shade], [40, cream], [43, shade], [48, cream]];

export const DC10: Airframe = {
  key: 'dc10', insignia: 'star43', scale: 0.27, offset: V(0, 0.98, -7.5), body, post: POST, metal: [0, 1.6], girth: 5.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [3.3, ...W.cuts, 16],
    aileron: { x0: 17.6, x1: 23.6, chord: 0.9 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 48.8, y: 1.5, rudderY: 6.2, post: 50.6, rake: 0.375, thick: 0.46,
    elev: sharp([0.5, 44.8], [10.4, 51.8], [10.85, 53.6], [10.4, 53.9], [0.5, 50.0]),
    fin: sharp([42.8, 2.4], [42.8, 4.6], [45.0, 6.3], [50.0, 12.2], [53.0, 12.2], [50.58, 6.1], [49.8, 4.6], [48.6, 2.2]),
    rudder: sharp([50.66, 6.3], [52.95, 12.1], [54.9, 12.1], [53.3, 6.3]),
  },
  retract: {
    x: 5.3, y: -4.62, z: 28.6, r: 0.66, top: -1.8, door: bare, leg: 0.26, third: { y: -4.72, z: 6.4, r: 0.52, top: -2.6 },
    more: [{ x: 5.3, y: -4.62, z: 30.2, r: 0.66, top: -1.8 }, { x: 0.45, y: -4.62, z: 29.8, r: 0.66, top: -2.6 }],
  },
  muzzles: [V(-3.6, -1.8, 18), V(3.6, -1.8, 18)],
  paint: {
    seed: 1010, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c8ced1', r: 0.36, m: 0.3 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.06], [0.72, 0.07]] as const) r.line((c) => { for (const x of [3.4, 9, 24]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [9, 12, 17.4]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.07, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [3.4, 24.2]) c.lineTo(x, at(x, 0.015)); }, 0.28, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base({ c: '#c1c7ca', r: 0.4, m: 0.3 }),
    flank: (r) => {
      r.base({ c: CREAM, r: 0.3 });
      stripes(r, LINES);
      r.rect(1, -6, 41, -2.2, { c: BARE, r: 0.35, m: 0.35 });
      seams(r, [12, 18, 24, 30, 36, 42], []);
      r.text('WINGS THROUGH TIME', 15.6, 2.0, 1.1, BROWN);
      for (const z of [7.4, 15.0, 27.6, 38.4]) r.line((c) => c.rect(z, -0.6, 1.1, 2.3), 0.07, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base({ c: CREAM, r: 0.3 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: ORANGE, r: 0.33 });
      r.fill((c) => { c.moveTo(40, 8.3); c.lineTo(58, 8.3); c.lineTo(58, 9.3); c.lineTo(40, 9.3); }, { c: MUSTARD, r: 0.35 });
      r.fill((c) => { c.moveTo(40, 7.1); c.lineTo(58, 7.1); c.lineTo(58, 8.1); c.lineTo(40, 8.1); }, { c: BROWN, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#c8ced1', r: 0.36, m: 0.3 }); r.line((c) => { c.moveTo(0.8, -49); c.lineTo(10.3, -53.1); }, 0.08, { c: 'rgba(20,24,28,0.42)' }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.map((l) => ({ ...l, z0: 2.8 }))),
    wing: [0xc9cfd2, 0xbbc2c6], under: bare, tailplane: 0xc9cfd2, fin: orange, rudder: [orange],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.7, 3.9, 0.04, 0.42), ...pane(body, 2.8, 4.05, 0.48, 0.84), ...pane(body, 3.2, 4.4, 0.9, 1.16),
      ...Array.from({ length: 30 }, (_, i) => pane(body, 9.4 + i * 1.0, 9.84 + i * 1.0, 1.2, 1.38, 1)).flat(),
    ], WINDOW);
    b.fairing([
      oval(16.6, 1.0, -2.0, -3.02, -2.6), oval(20, 3.15, -1.2, -3.4, -2.3), oval(31.6, 3.15, -1.2, -3.4, -2.3), oval(37, 1.0, -2.0, -2.96, -2.6),
    ], bare);
    // ---- the engine in the tail
    b.fairing([ring(41.4, 1.24, HIGH), ring(42.0, 1.42, HIGH), ring(45.5, 1.44, HIGH), ring(49.6, 1.16, HIGH), ring(51.2, 0.96, HIGH)], cream);
    b.rod(1.3, 0.34, 'alu', 'z', 0, HIGH, 41.5, 1.2);
    b.rod(1.12, 0.05, 'inside', 'z', 0, HIGH, 41.34);
    b.blob(0.34, 0.34, 0.45, 'alu', 0, HIGH, 41.34);
    for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7, p = (r: number, t: number) => V(r * Math.cos(t), HIGH + r * Math.sin(t), 41.28); b.strut(p(0.32, a), p(1.08, a + 0.16), 0.035, 'steel', 2); }
    b.rod(0.72, 1.6, 0x5d5a57, 'z', 0, HIGH, 51.8, 0.9);
    b.rod(0.62, 0.03, 'inside', 'z', 0, HIGH, 52.61);
    b.glow(0, HIGH, 52.64, 0.4);
    b.flame(0, HIGH, 52.7, 2.4, 0.32);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = Y + RISE * ENG;
      fanPod(b, s * ENG, wy - 1.95, lead(ENG) - 4.9, 0.98, wy, cream, bare, shade);
      b.box(0.05, 0.7, 1.4, shade, s * (ENG - 1.05), wy - 1.2, lead(ENG) - 3.2); // strake on the cowl
      for (const x of [6.0, 11.4, 16.2]) {
        const p = b.at(0, s, x, 0.9, false);
        b.blob(0.2, 0.3, 1.7, 0xbbc2c6, p.x, p.y - 0.22, p.z);
      }
      const p = b.at(0, s, 24.6, 0.14, true);
      b.blob(0.18, 0.14, 0.34, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
