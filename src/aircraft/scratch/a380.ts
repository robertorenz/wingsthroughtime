import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Airbus A380-800 (2005): 79.8 m span, 72.7 m long. The only airliner with two
 * decks from end to end, and the biggest: 853 seats at most, twenty-two wheels
 * and wings made in Wales that travelled to France by barge, ship and road.
 */
const POST = 71.4, Y = -2.7, RISE = 0.1, IN = 14.9, OUT = 25.7, SLOPE = 0.73, LE = 19.5;
const WHITE = '#f5f6f5', NAVY = '#173a5e', AQUA = '#2f9aa8', GOLD = '#d8a52f';
const white = 0xf5f6f5, shade = 0xe3e6e6, navy = 0x173a5e, aqua = 0x2f9aa8, wing = 0xcfd5d7, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.2, top: -1.65, mid: -1.9, bot: -2.15, kt: 2, kb: 2 },
  { z: 1.2, w: 1.55, top: -0.1, mid: -1.6, bot: -3.0, kt: 2, kb: 2 },
  { z: 3.4, w: 2.6, top: 1.95, mid: -1.1, bot: -3.65, kt: 2, kb: 2 },
  { z: 6.4, w: 3.28, top: 3.6, mid: -0.5, bot: -4.0, kt: 2, kb: 2 },
  { z: 10.5, w: 3.57, top: 4.35, mid: 0, bot: -4.1, kt: 2.05, kb: 2 },
  { z: 46.0, w: 3.57, top: 4.35, mid: 0, bot: -4.1, kt: 2.05, kb: 2 },
  { z: 57.0, w: 2.6, top: 4.25, mid: 0.95, bot: -2.1, kt: 2, kb: 2 },
  { z: 66.0, w: 1.25, top: 3.75, mid: 2.1, bot: 0.45, kt: 2, kb: 2 },
  { z: POST, w: 0.35, top: 3.15, mid: 2.7, bot: 2.25, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [6.0, LE + 5.2], [38.9, LE + 6 * SLOPE + 0.82 + 32.9 * 0.7], [39.7, LE + 28.9]], [[0, 42.2], [14.0, 43.8], [38.9, 51.6], [39.7, 51.7]], 2.4);
const LINES: Stripe[] = [
  { z0: 1.6, z1: 70, hi: (z) => -1.35 + Math.max(0, z - 46) * 0.045 + Math.max(0, 7 - z) * 0.04, lo: (z) => -1.7 + Math.max(0, z - 46) * 0.05 + Math.max(0, 7 - z) * 0.05, color: aqua },
];
const HULL: [number, number][] = [[0, white], [1.2, shade], [3.4, white], [6.4, shade], [10.5, white], [19, shade], [28, white], [37, shade], [46.0, white], [57.0, shade], [66.0, white]];

export const A380: Airframe = {
  key: 'a380', insignia: 'star43', scale: 0.215, offset: V(0, 1.24, -7.6), body, post: POST, metal: [0, 2], girth: 7.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.09, camber: 0.008, spars: [0.18, 0.7], taut: true, split: true, cuts: [3.6, ...W.cuts, OUT],
    aileron: { x0: 27.5, x1: 37, chord: 1.8 }, sheet: 2048,
  }],
  cockpit: { z: 6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 66.4, y: 2.5, rudderY: 4.2, post: 67.2, rake: 0.36, thick: 0.7,
    elev: sharp([0.7, 58.6], [14.4, 69.0], [15.1, 70.2], [15.1, 72.2], [0.7, 68.6]),
    fin: sharp([50.5, 3.9], [55.5, 5.0], [65.6, 16.2], [66.4, 16.6], [71.7, 16.6], [67.1, 4.2], [67.1, 3.2], [50.5, 3.2]),
    rudder: sharp([67.3, 4.2], [71.9, 16.6], [74.0, 16.6], [71.5, 4.2]),
  },
  retract: {
    x: 6.2, y: -6.5, z: 37.4, r: 0.75, top: -2.6, door: white, leg: 0.3, third: { y: -6.5, z: 7.6, r: 0.68, top: -3.4 },
    more: [{ x: 6.2, y: -6.5, z: 39.2, r: 0.75, top: -2.6 }, { x: 2.7, y: -6.5, z: 39.6, r: 0.75, top: -3.4 }, { x: 2.7, y: -6.5, z: 41.3, r: 0.75, top: -3.4 }, { x: 2.7, y: -6.5, z: 43.0, r: 0.75, top: -3.4 }],
  },
  muzzles: [V(-3.4, -1.8, 9), V(3.4, -1.8, 9)],
  paint: {
    seed: 380, tape: ['#cfd5d7', '#cfd5d7'],
    top: (r, w) => {
      r.base({ c: '#cfd5d7', r: 0.36, m: 0.3 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.08, 0.09], [0.72, 0.1]] as const) r.line((c) => { for (const x of [3.8, 14, 26, 38.4]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [9, 14, 20.4, 27, 32]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.1, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [3.6, 6, 39]) c.lineTo(x, at(x, 0.012)); }, 0.42, { c: '#e8ebec', m: 0.7, r: 0.25 });
    },
    under: (r) => r.base({ c: '#c6cdcf', r: 0.4, m: 0.3 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.28 });
      r.fill((c) => { for (let z = 0; z <= 72; z += 2) c.lineTo(z, -1.72 + Math.max(0, z - 46) * 0.05 + Math.max(0, 7 - z) * 0.05); c.lineTo(72, -9); c.lineTo(0, -9); }, { c: NAVY, r: 0.3 });
      stripes(r, LINES);
      seams(r, [8, 14, 20, 26, 32, 38, 44, 50, 56, 62], []);
      r.text('WINGS THROUGH TIME', 24, 1.5, 1.7, NAVY);
      for (const z of [8.2, 17.6, 32.6, 47.0]) r.line((c) => c.rect(z, -0.75, 1.2, 2.2), 0.08, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.28 }); r.rect(0, -9, 3, -1.45, { c: NAVY, r: 0.3 }); },
    vert: (r) => {
      r.base({ c: NAVY, r: 0.32 });
      for (const [i, c] of [[0, AQUA], [1, WHITE], [2, GOLD]] as const) r.fill((q) => { // three wings, one above another
        const y = 7.6 + i * 2.1, z = 62.4 + i * 1.7;
        q.moveTo(z - 1.6, y - 0.5); q.quadraticCurveTo(z + 2.2, y + 0.1, z + 5.6, y + 1.9); q.quadraticCurveTo(z + 1.6, y + 1.0, z - 1.6, y - 0.5);
      }, { c, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#cfd5d7', r: 0.36, m: 0.3 }); r.line((c) => { c.moveTo(1, -66.2); c.lineTo(14.6, -71.2); }, 0.12, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, belly: navy, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [wing, 0xc2c9cc], under: 0xb7bfc3, tailplane: wing, fin: navy, rudder: [navy],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 3.5, 4.5, 0.03, 0.4), ...pane(body, 3.6, 4.7, 0.45, 0.74), ...pane(body, 4.0, 5.1, 0.79, 1.0),
      ...Array.from({ length: 34 }, (_, i) => pane(body, 10.2 + i * 1.32, 10.8 + i * 1.32, 1.34, 1.46, 1)).flat(),
      ...Array.from({ length: 34 }, (_, i) => pane(body, 10.6 + i * 1.32, 11.2 + i * 1.32, 0.75, 0.87, 1)).flat(),
    ], WINDOW);
    b.rod(0.26, 1.3, 0x5d5a57, 'z', 0, 2.7, POST + 0.5, 0.36); // auxiliary power unit
    b.fairing([ // where the wing meets the belly
      { z: 18.5, w: 1.4, top: -2.6, mid: -3.5, bot: -4.1, kt: 2, kb: 2 }, { z: 24, w: 3.9, top: -1.4, mid: -3.0, bot: -4.75, kt: 2.4, kb: 2.6 }, { z: 41, w: 3.9, top: -1.4, mid: -3.0, bot: -4.75, kt: 2.4, kb: 2.6 }, { z: 49, w: 1.4, top: -2.6, mid: -3.4, bot: -4.0, kt: 2, kb: 2 },
    ], shade);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [IN, OUT]) fanPod(b, s * x, Y + RISE * x - 2.65, LE + W.lead(x) - 5.6, 1.2, Y + RISE * x, white, 0xb4bbbf, wing);
      for (const x of [9.6, 20.2, 30.4]) { // flap-track fairings
        const p = b.at(0, s, x, 0.88, false);
        b.blob(0.32, 0.46, 2.7, wing, p.x, p.y - 0.36, p.z);
      }
      const p = b.at(0, s, 39.6, 0.55, true); // wingtip fence, up and down
      b.strut(V(p.x, p.y, p.z - 0.3), V(p.x, p.y + 1.25, p.z + 0.9), 0.06, aqua, 12);
      b.strut(V(p.x, p.y, p.z - 0.3), V(p.x, p.y - 1.1, p.z + 0.9), 0.06, aqua, 12);
      b.blob(0.22, 0.18, 0.42, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z - 1.5);
      b.on(0);
    }
  },
};
