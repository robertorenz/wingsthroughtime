import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, oval, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Airbus A350-900 (2015; the first flew in 2013): 64.75 m span, 66.8 m long. More than half
 * of it carbon fibre: wings that sweep up into the tips without a corner, two of the
 * largest fans Rolls-Royce makes, and a dark mask round the cockpit windows.
 */
const POST = 61.6, Y = -1.8, RISE = 0.065, ENG = 10.4, LE = 20.4, SLOPE = 0.63, TIP = 32.37;
const WHITE = '#f6f7f7', TEAL = '#0f5f73', AMBER = '#e09a2f', BARE = '#bcc3c7';
const white = 0xf6f7f7, shade = 0xe3e7e8, teal = 0x0f5f73, amber = 0xe09a2f, carbon = 0x2b3238, bare = 0xbcc3c7, WINDOW = 0x1b2329;
const body = sections([
  oval(0, 0.2, -0.9, -1.4, -1.14), oval(0.8, 1.16, -0.02, -2.12, -0.96), oval(2.4, 2.06, 1.26, -2.68, -0.56), oval(4.9, 2.7, 2.5, -2.98, -0.2), oval(8.2, 2.98, 3.02, -3.04, 0), oval(42.0, 2.98, 3.04, -3.02, 0), oval(50.0, 2.36, 2.98, -1.7, 0.6), oval(57.6, 1.1, 2.6, 0.3, 1.45), oval(POST, 0.3, 2.12, 1.4, 1.76),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [27.4, lead(27.4)], [30.4, lead(27.4) + 2.7], [TIP, lead(27.4) + 5.6]], [[0, 34.4], [10.0, 35.1], [27.4, 40.6], [30.4, 42.0], [TIP, 43.5]], 1.7);
/** A gentle curve, then the tip turns up like a sabre. */
const bend = (x: number): number => 0.0019 * x * x + 0.24 * Math.max(0, x - 28.6) ** 2;
const wingY = (x: number): number => Y + RISE * x + bend(x);
const swoop = (z: number): number => Math.max(0, z - 34) ** 1.6 * 0.045;
const LINES: Stripe[] = [
  { z0: 34, z1: 60.6, hi: (z) => -2.6 + swoop(z) * 1.35, lo: () => -6, color: teal },
  { z0: 36, z1: 60.4, hi: (z) => -2.2 + swoop(z) * 1.42, lo: (z) => -2.6 + swoop(z) * 1.35, color: amber },
];
const HULL: [number, number][] = [[0, white], [0.8, white], [2.4, shade], [4.9, white], [8.2, white], [13, shade], [18, white], [23, shade], [28, white], [34, shade], [38, white], [42, shade], [46, white], [50, shade], [54, white], [57.6, shade]];

export const A350: Airframe = {
  key: 'a350', insignia: 'french', scale: 0.232, offset: V(0, 1.0, -7.0), body, post: POST, metal: [0, 1.4], girth: 5.2, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, bend, thick: 0.09, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [3.3, ...W.cuts, 15, 21, 28.6, 29.5, 31.3], aileron: { x0: 21.0, x1: 27.0, chord: 0.95 }, sheet: 2048 }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 57.0, y: 1.6, rudderY: 3.0, post: 56.6, rake: 0.4, thick: 0.46,
    elev: sharp([0.6, 51.8], [9.0, 58.2], [9.35, 60.4], [8.9, 60.7], [0.6, 57.7]),
    fin: sharp([46.2, 2.75], [49.6, 3.7], [56.9, 11.9], [60.2, 11.9], [56.5, 3.0], [56.5, 2.2], [46.2, 2.2]),
    rudder: sharp([56.65, 3.05], [60.3, 11.9], [62.1, 11.9], [60.0, 3.05]),
  },
  retract: { x: 5.3, y: -5.2, z: 31.4, r: 0.7, top: -1.6, door: white, leg: 0.25, third: { y: -5.3, z: 6.4, r: 0.54, top: -2.5 }, more: [{ x: 5.3, y: -5.2, z: 33.0, r: 0.7, top: -1.6 }] },
  muzzles: [V(-3.6, -1.7, 20), V(3.6, -1.7, 20)],
  paint: {
    seed: 350, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#cbd1d4', r: 0.36, m: 0.2 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.1, 0.74]) r.line((c) => { for (const x of [3.4, 10, 27]) c.lineTo(x, at(x, f)); }, 0.07, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [10, 13.4, 20.8]) r.line((c) => { c.moveTo(x, at(x, 0.74)); c.lineTo(x, at(x, 1)); }, 0.07, { c: 'rgba(20,24,28,0.4)' });
      r.rect(29.2, -60, 34, 5, { c: TEAL, r: 0.34 });
    },
    under: (r) => { r.base({ c: '#c5cbce', r: 0.4, m: 0.2 }); r.rect(29.2, -60, 34, 5, { c: TEAL, r: 0.34 }); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.25 }); stripes(r, LINES); seams(r, [13.4, 24.6, 36.4, 47.4], []);
      r.text('WINGS THROUGH TIME', 18.2, 2.02, 1.2, TEAL);
      for (const z of [7.6, 18.0, 34.6, 48.6]) r.line((c) => c.rect(z, -0.45, 1.08, 2.4), 0.06, { c: 'rgba(20,24,28,0.45)' });
    },
    metal: (r) => r.base({ c: WHITE, r: 0.25 }),
    vert: (r) => {
      r.base({ c: TEAL, r: 0.32 });
      for (let i = 0; i < 5; i++) r.line((c) => { c.moveTo(45, 3.6 + i * 1.5); c.quadraticCurveTo(55, 4.4 + i * 1.6, 64, 8.6 + i * 1.5); }, 0.34 - i * 0.04, { c: i % 2 ? WHITE : AMBER, r: 0.35 });
    },
    horiz: (r) => r.base({ c: '#cbd1d4', r: 0.36, m: 0.2 }),
  },
  low: {
    hull: HULL, belly: white, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [0xcbd1d4, 0xbdc4c8], under: bare, tailplane: 0xcbd1d4, fin: teal, rudder: [amber],
  },
  fit: (b) => {
    b.facets([...pane(body, 2.6, 4.75, 0.0, 0.5), ...pane(body, 2.6, 4.95, 0.5, 0.84), ...pane(body, 2.85, 5.3, 0.84, 1.16)], carbon); // the mask
    const up = (z: number, t: number) => { const p = pane(body, z, z + 0.02, t, t + 0.02, 1)[0][0]; return V(p.x, p.y + 0.03, p.z - 0.02); };
    for (const s of [-1, 1]) for (const t of [0.26, 0.56, 0.86]) { const p = up(2.75, t), q = up(4.4, t); b.strut(V(s * p.x, p.y, p.z), V(s * q.x, q.y, q.z), 0.035, 0x59636a); }
    b.facets(Array.from({ length: 36 }, (_, i) => pane(body, 9.3 + i * 1.08, 9.72 + i * 1.08, 1.17, 1.35, 1)).flat(), WINDOW);
    b.rod(0.24, 0.6, 0x5d5a57, 'z', 0, 1.76, POST + 0.2, 0.3);
    b.fairing([oval(18.4, 1.0, -2.1, -3.04, -2.6), oval(22.6, 3.1, -1.15, -3.5, -2.25, 2.4, 2.6), oval(35.4, 3.1, -1.15, -3.5, -2.25, 2.4, 2.6), oval(41.6, 1.0, -2.1, -3.0, -2.6)], shade);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = wingY(ENG);
      fanPod(b, s * ENG, wy - 2.12, lead(ENG) - 5.9, 1.36, wy, white, bare, shade);
      for (const x of [6.8, 14.2, 19.6]) { const p = b.at(0, s, x, 0.9, false); b.blob(0.2, 0.3, 1.8, 0xbdc4c8, p.x, p.y - 0.24, p.z); }
      const p = b.at(0, s, 28.0, 0.1, true); b.blob(0.18, 0.13, 0.34, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
