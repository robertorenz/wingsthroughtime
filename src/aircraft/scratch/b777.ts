import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Boeing 777-300ER (1995; this one 2004): 64.8 m span, 73.9 m long. A long, round
 * body on two of the biggest engines ever hung on a wing, raked wingtips, six
 * wheels on each main leg, and a tail cone flattened to a blade.
 */
const POST = 72.4, Y = -1.8, RISE = 0.1, ENG = 9.7, LE = 25.0, SLOPE = 0.63, TIP = 32.4;
const WHITE = '#f5f4ef', COAL = '#2d3740', GOLD = '#d19a3a', SAND = '#e6cf9c', BARE = '#bcc3c7';
const white = 0xf5f4ef, shade = 0xe4e4de, coal = 0x2d3740, gold = 0xd19a3a, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.2, top: -1.05, mid: -1.25, bot: -1.48, kt: 2, kb: 2 },
  { z: 0.9, w: 1.2, top: -0.12, mid: -1.02, bot: -2.2, kt: 2, kb: 2 },
  { z: 2.7, w: 2.12, top: 1.2, mid: -0.6, bot: -2.8, kt: 2, kb: 2 },
  { z: 5.4, w: 2.8, top: 2.56, mid: -0.2, bot: -3.06, kt: 2, kb: 2 },
  { z: 9.0, w: 3.1, top: 3.1, mid: 0, bot: -3.12, kt: 2, kb: 2 },
  { z: 50.0, w: 3.1, top: 3.12, mid: 0, bot: -3.08, kt: 2, kb: 2 },
  { z: 59.5, w: 2.4, top: 3.04, mid: 0.7, bot: -1.66, kt: 2, kb: 2 },
  { z: 67.0, w: 1.1, top: 2.76, mid: 1.6, bot: 0.4, kt: 2, kb: 2 },
  { z: POST, w: 0.14, top: 2.4, mid: 1.75, bot: 1.1, kt: 2, kb: 2 },
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked(
  [[0, LE], [29.6, lead(29.6)], [31.3, lead(29.6) + 1.9], [TIP, lead(29.6) + 3.6]],
  [[0, 38.6], [10.2, 39.4], [29.6, 46.6], [31.3, 47.5], [TIP, 48.3]], 1.9);
const bend = (x: number): number => 0.0011 * x * x;
const wingY = (x: number): number => Y + RISE * x + bend(x);
const sweep = (z: number): number => Math.max(0, (z - 40) / 28) ** 2;
const LINES: Stripe[] = [
  { z0: 34, z1: 71.6, hi: (z) => -2.2 + sweep(z) * 4.6, lo: () => -5.4, color: coal },
  { z0: 34, z1: 71.0, hi: (z) => -1.75 + sweep(z) * 4.9, lo: (z) => -2.2 + sweep(z) * 4.6, color: gold },
];
const HULL: [number, number][] = [[0, white], [0.9, white], [2.7, shade], [5.4, white], [9.0, white], [15, shade], [21, white], [27, shade], [34, white], [40, shade], [45, white], [50, shade], [54.6, white], [59.5, shade], [63.2, white], [67, shade]];

export const B777: Airframe = {
  key: 'b777', insignia: 'star43', scale: 0.215, offset: V(0, 0.88, -7.6), body, post: POST, metal: [0, 1.6], girth: 5.4, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, bend, thick: 0.095, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [3.4, ...W.cuts, 16, 23],
    aileron: { x0: 21.4, x1: 28.6, chord: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 66.4, y: 1.7, rudderY: 3.2, post: 66.4, rake: 0.42, thick: 0.5,
    elev: sharp([0.5, 60.4], [10.4, 68.0], [10.75, 70.4], [10.3, 70.6], [0.5, 67.0]),
    fin: sharp([54.6, 2.85], [58.4, 3.8], [66.6, 12.4], [70.5, 12.4], [66.4, 3.2], [66.4, 2.3], [54.6, 2.3]),
    rudder: sharp([66.5, 3.25], [70.4, 12.0], [72.6, 12.0], [70.2, 3.25]),
  },
  retract: {
    x: 5.4, y: -5.3, z: 35.2, r: 0.68, top: -1.8, door: white, leg: 0.28, third: { y: -5.4, z: 6.4, r: 0.55, top: -2.6 },
    more: [{ x: 5.4, y: -5.3, z: 36.7, r: 0.68, top: -1.8 }, { x: 5.4, y: -5.3, z: 38.2, r: 0.68, top: -1.8 }],
  },
  muzzles: [V(-3.6, -1.8, 24), V(3.6, -1.8, 24)],
  paint: {
    seed: 777, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c8ced1', r: 0.36, m: 0.3 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.07], [0.74, 0.08]] as const) r.line((c) => { for (const x of [3.5, 10.2, 29]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [10.2, 13.2, 21.2]) r.line((c) => { c.moveTo(x, at(x, 0.74)); c.lineTo(x, at(x, 1)); }, 0.08, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [3.5, 29.4]) c.lineTo(x, at(x, 0.015)); }, 0.32, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base({ c: '#c1c7ca', r: 0.4, m: 0.3 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.28 });
      stripes(r, LINES);
      seams(r, [12.6, 20, 28.4, 40, 50, 59.5], []);
      r.text('WINGS THROUGH TIME', 22.4, 2.15, 1.3, COAL);
      for (const z of [7.9, 19.6, 41.6, 54.4]) r.line((c) => c.rect(z, -0.45, 1.1, 2.4), 0.07, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => r.base({ c: WHITE, r: 0.28 }),
    vert: (r) => {
      r.base({ c: COAL, r: 0.33 });
      for (const [k, c, w] of [[0, GOLD, 1.5], [1, SAND, 0.7], [2, GOLD, 0.35]] as const) r.line((q) => { q.moveTo(54, 4.0 + k * 1.5); q.quadraticCurveTo(65, 4.4 + k * 1.7, 75, 10.4 + k * 1.3); }, w, { c, r: 0.35 }); // a dune, and two more beyond it
    },
    horiz: (r) => { r.base({ c: '#c8ced1', r: 0.36, m: 0.3 }); r.line((c) => { c.moveTo(0.8, -66.2); c.lineTo(10.3, -69.8); }, 0.08, { c: 'rgba(20,24,28,0.42)' }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [0xc9cfd2, 0xbbc2c6], under: bare, tailplane: 0xc9cfd2, fin: coal, rudder: [gold],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 3.1, 4.3, 0.04, 0.4), ...pane(body, 3.2, 4.5, 0.46, 0.8), ...pane(body, 3.6, 4.9, 0.86, 1.1),
      ...Array.from({ length: 41 }, (_, i) => pane(body, 10.2 + i * 1.14, 10.66 + i * 1.14, 1.2, 1.37, 1)).flat(),
    ], WINDOW);
    b.rod(0.2, 0.4, 0x5d5a57, 'z', -0.3, 1.8, 70.6, 0.26); // auxiliary power unit, out to one side of the blade
    b.fairing([
      { z: 22.6, w: 1.0, top: -2.1, mid: -2.7, bot: -3.12, kt: 2, kb: 2 }, { z: 27, w: 3.25, top: -1.2, mid: -2.4, bot: -3.6, kt: 2.4, kb: 2.6 }, { z: 39.6, w: 3.25, top: -1.2, mid: -2.4, bot: -3.6, kt: 2.4, kb: 2.6 }, { z: 46, w: 1.0, top: -2.1, mid: -2.7, bot: -3.08, kt: 2, kb: 2 },
    ], shade);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = wingY(ENG);
      fanPod(b, s * ENG, wy - 2.2, lead(ENG) - 6.6, 1.42, wy, white, bare, shade);
      for (const x of [7.0, 14.6, 19.8]) {
        const p = b.at(0, s, x, 0.9, false);
        b.blob(0.22, 0.32, 2.0, 0xbbc2c6, p.x, p.y - 0.25, p.z);
      }
      const p = b.at(0, s, 30.4, 0.12, true);
      b.blob(0.2, 0.15, 0.38, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
