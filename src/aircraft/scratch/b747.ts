import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Boeing 747-100 (1969): 59.6 m span, 70.6 m long. The jumbo: ten seats
 * across, a flight deck upstairs so that the nose could open for freight, and
 * four fan engines each wide enough to stand up in.
 */
const POST = 69.4, METAL = 5, Y = -2.1, RISE = 0.115, IN = 11.7, OUT = 20.9, SLOPE = 0.87, LE = 19;
const WHITE = '#f4f4f0', TEAL = '#14607a', GOLD = '#d8a52f', BARE = '#b9bfc2';
const white = 0xf4f4f0, shade = 0xe2e4e3, teal = 0x14607a, gold = 0xd8a52f, bare = 0xb4bbbf, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.15, top: -0.7, mid: -0.9, bot: -1.1, kt: 2, kb: 2 },
  { z: 1.0, w: 1.25, top: 0.65, mid: -0.7, bot: -2.0, kt: 2, kb: 2 },
  { z: 3.2, w: 2.25, top: 2.5, mid: -0.3, bot: -2.95, kt: 2, kb: 2 },
  { z: 5.6, w: 2.82, top: 4.35, mid: -0.05, bot: -3.35, kt: 1.8, kb: 2 },
  { z: 8.5, w: 3.14, top: 5.05, mid: 0, bot: -3.55, kt: 1.72, kb: 2 },
  { z: 15.0, w: 3.25, top: 5.0, mid: 0, bot: -3.6, kt: 1.72, kb: 2 },
  { z: 20.5, w: 3.25, top: 3.85, mid: 0, bot: -3.6, kt: 1.95, kb: 2 },
  { z: 26.0, w: 3.25, top: 3.7, mid: 0, bot: -3.6, kt: 2, kb: 2 },
  { z: 48.0, w: 3.25, top: 3.7, mid: 0, bot: -3.55, kt: 2, kb: 2 },
  { z: 58.0, w: 2.35, top: 3.55, mid: 0.8, bot: -1.6, kt: 2, kb: 2 },
  { z: 65.5, w: 1.15, top: 3.05, mid: 1.6, bot: 0.35, kt: 2, kb: 2 },
  { z: POST, w: 0.3, top: 2.5, mid: 2.05, bot: 1.6, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [29.2, LE + 29.2 * SLOPE], [29.8, LE + 29.8 * SLOPE + 0.6]], [[0, 35.8], [IN, 38.2], [29.2, 48.4], [29.8, 48.4]], 1.7);
const LINES: Stripe[] = [
  { z0: 2.2, z1: 66, hi: (z) => 1.32 + Math.max(0, z - 50) * 0.02, lo: (z) => 0.5 + Math.max(0, z - 50) * 0.03, color: teal },
  { z0: 2.4, z1: 66, hi: (z) => 0.28 + Math.max(0, z - 50) * 0.03, lo: (z) => 0.02 + Math.max(0, z - 50) * 0.035, color: gold },
];
const HULL: [number, number][] = [[0, white], [1.0, white], [3.2, shade], [5.6, white], [8.5, white], [15.0, shade], [20.5, white], [26.0, shade], [34, white], [41, shade], [48.0, white], [58.0, shade], [65.5, white]];

export const B747: Airframe = {
  key: 'b747', insignia: 'star43', scale: 0.25, offset: V(0, 1.05, -8.6), body, post: POST, metal: [0, METAL], girth: 6.9, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.68], taut: true, split: true, cuts: [3.2, ...W.cuts, OUT],
    aileron: { x0: 22, x1: 27.8, chord: 1.4 }, sheet: 2048,
  }],
  cockpit: { z: 6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 65, y: 1.8, rudderY: 3.4, post: 65.4, rake: 0.38, thick: 0.6,
    elev: sharp([0.6, 58.4], [10.8, 67.0], [11.0, 69.6], [10.6, 69.8], [0.6, 66.6]),
    fin: sharp([49.5, 3.0], [53.5, 4.0], [63.9, 13.2], [67.9, 13.2], [69.1, 12.7], [65.4, 3.3], [65.4, 2.5], [49.5, 2.5]),
    rudder: sharp([65.4, 3.5], [69.05, 12.6], [71.2, 12.6], [69.4, 3.5]),
  },
  retract: {
    x: 5.5, y: -6.6, z: 34.0, r: 0.66, top: -2, door: white, leg: 0.24, third: { y: -6.6, z: 8.2, r: 0.62, top: -3 },
    more: [{ x: 5.5, y: -6.6, z: 35.6, r: 0.66, top: -2 }, { x: 1.9, y: -6.6, z: 36.8, r: 0.66, top: -3 }, { x: 1.9, y: -6.6, z: 38.4, r: 0.66, top: -3 }],
  },
  muzzles: [V(-3.0, -1.6, 9), V(3.0, -1.6, 9)],
  paint: {
    seed: 747, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c9cfd1', r: 0.36, m: 0.35 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.09, 0.07], [0.7, 0.08]] as const) r.line((c) => { for (const x of [3.4, IN, 20, 28.6]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [7, IN, 16, 21.6]) r.line((c) => { c.moveTo(x, at(x, 0.7)); c.lineTo(x, at(x, 1)); }, 0.08, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [3.2, 29.4]) c.lineTo(x, at(x, 0.015)); }, 0.35, { c: '#e6e9ea', m: 0.7, r: 0.25 });
    },
    under: (r) => r.base({ c: '#c0c6c9', r: 0.4, m: 0.35 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 });
      r.rect(0, -8, 70, -0.9, { c: BARE, r: 0.34, m: 0.6 });
      seams(r, [9, 14, 19.5, 25, 31, 37, 43, 49, 55, 61], [-0.9, 3.6]);
      stripes(r, LINES);
      r.text('WINGS THROUGH TIME', 27, 1.85, 1.75, TEAL);
      for (const z of [9.6, 19.0, 28.6, 40.2, 52.2]) r.line((c) => c.rect(z, -0.7, 1.15, 2.4), 0.07, { c: 'rgba(20,24,28,0.55)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); r.rect(0, -8, 8, -0.9, { c: BARE, r: 0.34, m: 0.6 }); stripes(r, LINES); seams(r, [1.5], []); },
    vert: (r) => {
      r.base({ c: TEAL, r: 0.33 });
      r.fill((c) => c.arc(63.8, 8.4, 2.05, 0, 7), { c: GOLD, r: 0.35 });
      r.fill((c) => { c.moveTo(61, 7.0); c.lineTo(67, 9.0); c.lineTo(61.2, 8.0); }, { c: WHITE, r: 0.35 });
      r.fill((c) => { c.moveTo(61.2, 8.3); c.lineTo(66.6, 9.9); c.lineTo(61.9, 9.1); }, { c: WHITE, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#c9cfd1', r: 0.36, m: 0.35 }); r.line((c) => { c.moveTo(1, -65.1); c.lineTo(10.6, -68.9); }, 0.09, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [0xcdd3d5, 0xc0c7ca], under: bare, tailplane: 0xcdd3d5, fin: teal, rudder: [teal],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 4.55, 5.65, 0.04, 0.34), ...pane(body, 4.65, 5.75, 0.38, 0.66), ...pane(body, 4.95, 6.1, 0.7, 0.92),
      ...Array.from({ length: 5 }, (_, i) => pane(body, 8.6 + i * 1.3, 9.2 + i * 1.3, 0.84, 0.95, 1)).flat(),
      ...Array.from({ length: 34 }, (_, i) => pane(body, 7.2 + i * 1.5, 7.85 + i * 1.5, 1.33, 1.46, 1)).flat(),
    ], WINDOW);
    b.rod(0.22, 1.2, 0x5d5a57, 'z', 0, 2.05, POST + 0.4, 0.3); // auxiliary power unit
    b.fairing([ // where the wing meets the belly
      { z: 20, w: 1.2, top: -2.2, mid: -3.0, bot: -3.6, kt: 2, kb: 2 }, { z: 25, w: 3.4, top: -1.2, mid: -2.6, bot: -4.05, kt: 2.4, kb: 2.6 }, { z: 36, w: 3.4, top: -1.2, mid: -2.6, bot: -4.05, kt: 2.4, kb: 2.6 }, { z: 43, w: 1.2, top: -2.2, mid: -3.0, bot: -3.6, kt: 2, kb: 2 },
    ], bare);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [IN, OUT]) {
        const wy = Y + RISE * x, y = wy - 2.35, z = LE + x * SLOPE - 4.6;
        const ring = (dz: number, r: number) => ({ z: z + dz, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
        b.fairing([ring(0, 1.2), ring(0.5, 1.36), ring(1.8, 1.38), ring(3.6, 1.16)], white, s * x);
        b.fairing([ring(3.3, 0.92), ring(5.0, 0.8), ring(6.4, 0.56)], bare, s * x); // engine core behind the fan duct
        b.rod(1.24, 0.3, 'alu', 'z', s * x, y, z + 0.1, 1.16);
        b.rod(1.08, 0.05, 'inside', 'z', s * x, y, z - 0.06);
        b.blob(0.36, 0.36, 0.5, 'alu', s * x, y, z - 0.06);
        for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7; b.strut(V(s * x + 0.34 * Math.cos(a), y + 0.34 * Math.sin(a), z - 0.12), V(s * x + 1.04 * Math.cos(a + 0.16), y + 1.04 * Math.sin(a + 0.16), z - 0.1), 0.035, 'steel', 2); }
        b.rod(0.4, 1.0, 0x5d5a57, 'z', s * x, y, z + 6.7, 0.52);
        b.flame(s * x, y, z + 7.2, 2.4, 0.3);
        b.fairing([ // pylon
          { z: z + 1.4, w: 0.12, top: y + 1.5, mid: y + 1.3, bot: y + 1.0, kt: 3, kb: 3 }, { z: z + 4.4, w: 0.24, top: wy + 0.1, mid: y + 1.3, bot: y + 0.7, kt: 4, kb: 4 }, { z: z + 8.0, w: 0.16, top: wy, mid: wy - 0.5, bot: wy - 0.9, kt: 3, kb: 3 },
        ], shade, s * x);
      }
      for (const x of [7.6, 16.4, 23.6]) { // flap-track fairings
        const p = b.at(0, s, x, 0.86, false);
        b.blob(0.24, 0.36, 2.1, 0xc0c7ca, p.x, p.y - 0.3, p.z);
      }
      const p = b.at(0, s, 29.2, 0.2, true);
      b.blob(0.22, 0.18, 0.4, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
