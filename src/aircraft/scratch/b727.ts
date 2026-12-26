import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, jetPod, oval, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Boeing 727-200 (1967; the first ones flew in 1963): 32.9 m span, 46.7 m long.
 * Three engines at the back, the middle one breathing through a mouth at the
 * foot of the fin, a T-tail on top of it all, and a wing left perfectly clean.
 */
const POST = 41.6, Y = -1.3, RISE = 0.055, LE = 17.2, SLOPE = 0.68, TIP = 16.46, POD = 2.72, HIGH = 0.95;
const WHITE = '#f5f3ec', RED = '#b5291f', GOLD = '#d8a63a', BARE = '#bcc3c7';
const white = 0xf5f3ec, shade = 0xe5e3dc, red = 0xb5291f, gold = 0xd8a63a, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.12, -0.5, -0.76, -0.62), oval(0.7, 0.76, 0.06, -1.24, -0.54), oval(1.9, 1.28, 0.8, -1.68, -0.36), oval(3.3, 1.64, 1.72, -1.92, -0.16),
  oval(5.2, 1.88, 2.0, -2.1, 0), oval(29.5, 1.88, 2.0, -2.08, 0), oval(34.5, 1.56, 2.0, -1.3, 0.35), oval(39, 0.9, 1.86, 0, 0.95), oval(POST, 0.58, 1.62, 0.5, 1.06),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [15.9, lead(15.9)], [TIP, lead(TIP) + 0.5]], [[0, 27.2], [5.2, 27.7], [15.9, 30.6], [TIP, 30.9]], 1.1);
const LINES: Stripe[] = [
  { z0: 1.0, z1: 40.8, hi: (z) => 0.86 + Math.max(0, z - 30) * 0.02, lo: (z) => 0.12 + Math.max(0, z - 30) * 0.03, color: red },
  { z0: 1.4, z1: 40.2, hi: (z) => 0.02 + Math.max(0, z - 30) * 0.03, lo: (z) => -0.16 + Math.max(0, z - 30) * 0.034, color: gold },
  { z0: 4.2, z1: 36, hi: () => -0.72, lo: () => -4, color: bare },
];
const HULL: [number, number][] = [[0, white], [0.7, white], [1.9, shade], [3.3, white], [5.2, white], [12, shade], [19, white], [25, shade], [29.5, white], [34.5, shade], [39, bare]];

export const B727: Airframe = {
  key: 'b727', insignia: 'star43', scale: 0.31, offset: V(0, 0.62, -7.6), body, post: POST, metal: [0, 1.4], girth: 3.4, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [2.2, ...W.cuts],
    aileron: { x0: 11.6, x1: 15.6, chord: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 43.6, y: 6.75, rudderY: 1.95, post: 41.65, rake: 0.56, thick: 0.3,
    elev: sharp([0.1, 41.0], [5.2, 44.9], [5.45, 46.1], [5.2, 46.4], [0.1, 44.6]),
    fin: sharp([32.6, 2.4], [35.0, 3.3], [40.8, 6.75], [44.65, 6.75], [41.6, 1.9], [41.6, 1.4], [32.6, 1.4]),
    rudder: sharp([41.7, 2.0], [44.5, 6.45], [45.6, 6.45], [43.5, 2.0]),
  },
  retract: { x: 2.86, y: -2.95, z: 25.6, r: 0.6, top: -1.2, door: bare, leg: 0.17, third: { y: -3.0, z: 4.9, r: 0.42, top: -1.6 } },
  muzzles: [V(-2.6, -1.2, 17), V(2.6, -1.2, 17)],
  paint: {
    seed: 727, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c6ccd0', r: 0.36, m: 0.35 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.05], [0.7, 0.06]] as const) r.line((c) => { for (const x of [2.2, 5.2, 15.6]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [5.2, 8.6, 11.4]) r.line((c) => { c.moveTo(x, at(x, 0.7)); c.lineTo(x, at(x, 1)); }, 0.06, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [2.2, 15.8]) c.lineTo(x, at(x, 0.015)); }, 0.22, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base({ c: '#c0c6c9', r: 0.4, m: 0.35 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 });
      stripes(r, LINES);
      seams(r, [7.5, 12, 16.5, 21, 25.5, 30, 34, 38], [-0.9]);
      r.text('WINGS THROUGH TIME', 13.6, 1.44, 0.72, RED);
      for (const z of [5.5, 17.2, 28.2]) r.line((c) => c.rect(z, -0.62, 0.86, 1.8), 0.05, { c: 'rgba(20,24,28,0.5)' });
      r.line((c) => { c.moveTo(36.2, -0.9); c.lineTo(40.2, -0.15); }, 0.07, { c: 'rgba(20,24,28,0.6)' }); // the stairs under the tail
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); seams(r, [1.3], []); },
    vert: (r) => {
      r.base({ c: RED, r: 0.33 });
      r.fill((c) => { c.moveTo(30, 4.1); c.lineTo(48, 4.1); c.lineTo(48, 4.75); c.lineTo(30, 4.75); }, { c: WHITE, r: 0.33 });
      r.fill((c) => { c.moveTo(30, 3.7); c.lineTo(48, 3.7); c.lineTo(48, 3.95); c.lineTo(30, 3.95); }, { c: GOLD, r: 0.33 });
    },
    horiz: (r) => { r.base({ c: '#c6ccd0', r: 0.36, m: 0.35 }); r.line((c) => { c.moveTo(0.3, -43.6); c.lineTo(5.2, -45.8); }, 0.06, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.slice(0, 2).map((l) => ({ ...l, z0: 1.9 }))),
    wing: [0xc9cfd3, 0xbbc2c6], under: bare, tailplane: 0xc9cfd3, fin: red, rudder: [red],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.05, 2.85, 0.04, 0.42), ...pane(body, 2.12, 2.95, 0.48, 0.86), ...pane(body, 2.4, 3.25, 0.93, 1.2),
      ...Array.from({ length: 30 }, (_, i) => pane(body, 6.9 + i * 0.78, 7.22 + i * 0.78, 1.18, 1.36, 1)).flat(),
    ], WINDOW);
    b.fairing([ // where the wing meets the belly
      oval(16.6, 0.6, -1.5, -2.08, -1.8), oval(19.4, 1.95, -0.8, -2.36, -1.6), oval(27.4, 1.95, -0.8, -2.36, -1.6), oval(31, 0.6, -1.4, -2.0, -1.7),
    ], bare);
    b.fairing([oval(30.4, 0.74, 3.62, 2.02, 2.8), oval(30.9, 0.86, 3.74, 1.8, 2.8), oval(33.5, 0.84, 3.66, 1.6, 2.7), oval(37, 0.62, 3.2, 1.4, 2.4), oval(40.6, 0.3, 2.3, 1.2, 1.8)], white); // the middle engine's mouth
    b.fairing([oval(30.34, 0.7, 3.58, 2.06, 2.8), oval(30.44, 0.76, 3.65, 2.0, 2.8), oval(30.7, 0.84, 3.72, 1.9, 2.8)], 'alu');
    b.blob(0.63, 0.68, 0.04, 'inside', 0, 2.81, 30.34);
    b.rod(0.5, 0.7, 0x5d5a57, 'z', 0, 1.06, POST + 0.3, 0.56);
    b.rod(0.44, 0.02, 'inside', 'z', 0, 1.06, POST + 0.66);
    b.glow(0, 1.06, POST + 0.68, 0.3);
    b.flame(0, 1.06, POST + 0.7, 1.8, 0.24);
    b.blob(0.26, 0.26, 2.0, white, 0, 6.8, 42.6); // where the tailplane sits on the fin
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 1.4, 0.75, 33.2), V(s * 2.2, HIGH, 33.2), 0.14, white, 11);
      jetPod(b, s * POD, HIGH, 29.7, 6.8, 0.66, white);
      b.rod(0.62, 0.22, 'alu', 'z', s * POD, HIGH, 29.84, 0.59);
      b.on(s);
      for (const x of [3.4, 7.0, 10.4]) { // flap-track fairings
        const p = b.at(0, s, x, 0.88, false);
        b.blob(0.14, 0.2, 1.1, 0xbbc2c6, p.x, p.y - 0.14, p.z);
      }
      const p = b.at(0, s, 16.1, 0.14, true);
      b.blob(0.12, 0.1, 0.24, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
