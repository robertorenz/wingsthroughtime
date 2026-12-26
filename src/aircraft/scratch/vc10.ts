import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, jetPod, oval, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Vickers VC10 (1964; the first flew in 1962): 44.55 m span, 48.36 m long. Made to get out of
 * short, high, hot airfields in Africa: a clean wing full of flaps, four engines in pairs
 * at the back, and a tail as tall as a house.
 */
const POST = 43.4, Y = -1.05, RISE = 0.06, LE = 15.6, SLOPE = 0.72, TIP = 22.27, POD = 2.95, HIGH = 0.62;
const WHITE = '#f4f4f0', BLUE = '#1d3a63', GOLD = '#d2a23a', BARE = '#c3c9cc';
const white = 0xf4f4f0, shade = 0xe2e3df, blue = 0x1d3a63, gold = 0xd2a23a, bare = 0xc3c9cc, WINDOW = 0x1b2329;
const body = sections([
  oval(0, 0.16, -0.5, -0.86, -0.68), oval(0.7, 0.8, 0.12, -1.34, -0.6), oval(2.0, 1.36, 0.92, -1.68, -0.36), oval(3.8, 1.76, 1.62, -1.88, -0.12), oval(6.0, 1.88, 1.9, -1.9, 0), oval(29.0, 1.88, 1.92, -1.88, 0.02), oval(35.0, 1.6, 1.86, -1.36, 0.26), oval(40.0, 0.92, 1.66, -0.24, 0.72), oval(POST, 0.34, 1.44, 0.5, 0.96),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [21.0, lead(21.0)], [TIP, lead(21.0) + 1.7]], [[0, 27.6], [7.4, 28.1], [21.0, 33.4], [TIP, 34.2]], 1.2);
const LINES: Stripe[] = [
  { z0: 0.6, z1: 42.6, hi: (z) => 0.5 + Math.max(0, z - 30) * 0.03, lo: (z) => -0.22 + Math.max(0, z - 30) * 0.05, color: blue },
  { z0: 1.0, z1: 42.2, hi: (z) => -0.3 + Math.max(0, z - 30) * 0.055, lo: (z) => -0.44 + Math.max(0, z - 30) * 0.058, color: gold },
];
const HULL: [number, number][] = [[0, white], [0.7, white], [2.0, shade], [3.8, white], [6.0, white], [10, shade], [15, white], [20, shade], [25, white], [29, shade], [35, white], [40, shade]];

export const VC10: Airframe = {
  key: 'vc10', insignia: 'rafA', scale: 0.3, offset: V(0, 1.0, -6.4), body, post: POST, metal: [0, 1.4], girth: 3.4, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [2, ...W.cuts, 14], aileron: { x0: 14.6, x1: 20.6, chord: 0.9 }, sheet: 2048 }],
  cockpit: { z: 4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 47.0, y: 8.1, rudderY: 1.9, post: 43.0, rake: 0.56, thick: 0.34,
    elev: sharp([0.1, 43.4], [6.3, 47.5], [6.6, 48.6], [6.3, 48.9], [0.1, 47.6]),
    fin: sharp([31.2, 1.8], [35.2, 2.6], [41.4, 8.1], [47.0, 8.1], [43.0, 1.8], [43.0, 1.2], [31.2, 1.2]),
    rudder: sharp([43.1, 1.9], [46.8, 7.75], [48.1, 7.75], [45.6, 1.9]),
  },
  retract: { x: 3.25, y: -3.1, z: 24.0, r: 0.6, top: -1.2, door: bare, leg: 0.18, third: { y: -3.15, z: 4.6, r: 0.44, top: -1.7 }, more: [{ x: 3.25, y: -3.1, z: 25.5, r: 0.6, top: -1.2 }] },
  muzzles: [V(-2.4, -1.0, 15), V(2.4, -1.0, 15)],
  paint: {
    seed: 1962, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c9cfd2', r: 0.34, m: 0.35 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.12, 0.72]) r.line((c) => { for (const x of [2, 7.4, 21]) c.lineTo(x, at(x, f)); }, 0.06, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [7.4, 10.8, 14.4]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.06, { c: 'rgba(20,24,28,0.4)' });
      for (const x of [8.8, 15.2]) r.line((c) => { c.moveTo(x, at(x, 0)); c.lineTo(x, at(x, 0.7)); }, 0.09, { c: 'rgba(20,24,28,0.5)' }); // fences
    },
    under: (r) => r.base({ c: '#c3c9cc', r: 0.38, m: 0.35 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.28 }); r.rect(0, -6, 46, -0.44, { c: BARE, r: 0.34, m: 0.4 }); stripes(r, LINES); seams(r, [7.6, 14, 20.6, 27.4, 34.4], []);
      r.text('WINGS THROUGH TIME', 12.4, 1.16, 0.84, BLUE);
      for (const z of [6.4, 20.8, 30.6]) r.line((c) => c.rect(z, -0.72, 0.86, 1.7), 0.05, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.28 }); r.rect(0, -6, 3, -0.44, { c: BARE, r: 0.34, m: 0.4 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: BLUE, r: 0.3 });
      r.fill((c) => { for (const [z, v] of [[38.6, 4.0], [45.6, 6.7], [44.2, 5.4], [46.6, 5.3], [42.4, 4.3], [43.3, 3.9]]) c.lineTo(z, v); }, { c: GOLD, r: 0.35 }); // a gold swift
    },
    horiz: (r) => r.base({ c: '#c9cfd2', r: 0.34, m: 0.35 }),
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.map((l) => ({ ...l, z0: 2.0 }))),
    wing: [0xc9cfd2, 0xb9c0c4], under: bare, tailplane: 0xc9cfd2, fin: blue, rudder: [blue],
  },
  fit: (b) => {
    b.facets([...pane(body, 2.0, 3.1, 0.04, 0.42), ...pane(body, 2.05, 3.2, 0.48, 0.84), ...pane(body, 2.3, 3.5, 0.9, 1.16), ...Array.from({ length: 23 }, (_, i) => pane(body, 7.7 + i * 1.0, 8.02 + i * 1.0, 1.28, 1.42, 1)).flat()], WINDOW);
    b.fairing([oval(40.4, 0.16, 8.0, 7.6), oval(42.4, 0.34, 8.4, 7.75), oval(46.6, 0.34, 8.4, 7.75), oval(49.0, 0.05, 8.15, 8.0)], blue); // bullet where the tail planes meet
    b.fairing([oval(14.4, 0.7, -1.3, -1.92, -1.6), oval(17.4, 1.95, -0.6, -2.16, -1.4, 2.4, 2.6), oval(27.0, 1.95, -0.6, -2.16, -1.4, 2.4, 2.6), oval(30.4, 0.7, -1.3, -1.9, -1.6)], bare);
    b.rod(0.2, 0.5, 0x5d5a57, 'z', 0, 0.97, POST + 0.2, 0.32);
    for (const s of [-1, 1] as const) {
      b.box(1.6, 0.26, 4.0, bare, s * 2.05, HIGH, 35.8); // stub that carries both
      for (const q of [0, 1.42]) { jetPod(b, s * (POD + q), HIGH, 32.6, 6.6, 0.74, blue); b.rod(0.71, 0.24, 'alu', 'z', s * (POD + q), HIGH, 32.7, 0.66); }
      b.box(0.8, 1.1, 4.6, blue, s * (POD + 0.71), HIGH, 35.8);
      b.on(s);
      for (const x of [9.0, 13.6]) { const p = b.at(0, s, x, 0.92, false); b.blob(0.16, 0.22, 1.2, bare, p.x, p.y - 0.14, p.z); }
      const p = b.at(0, s, 21.4, 0.15, true); b.blob(0.13, 0.09, 0.26, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
