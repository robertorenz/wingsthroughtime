import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Boeing 707-320B (1962): 44.4 m span, 46.6 m long. The airliner that made the
 * jet age ordinary: swept wings, four fan engines on pylons, and the aerial
 * that points forward like a lance from the top of the fin.
 */
const POST = 44.4, Y = -1.4, RISE = 0.12, IN = 8.3, OUT = 14.3, SLOPE = 0.76, LE = 13.4;
const BARE = { c: '#c0c6c9', r: 0.3, m: 0.65 }, WHITE = '#f3f3ef', RED = '#c0392b', GOLD = '#e0a42e';
const white = 0xf3f3ef, bare = 0xbdc4c7, shade = 0xadb5b9, red = 0xc0392b, gold = 0xe0a42e, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.12, top: -0.56, mid: -0.66, bot: -0.78, kt: 2, kb: 2 },
  { z: 0.9, w: 0.86, top: 0.2, mid: -0.56, bot: -1.34, kt: 2, kb: 2 },
  { z: 2.5, w: 1.42, top: 1.1, mid: -0.34, bot: -1.82, kt: 2, kb: 2 },
  { z: 4.4, w: 1.76, top: 1.92, mid: -0.12, bot: -2.08, kt: 2, kb: 2 },
  { z: 6.6, w: 1.88, top: 2.1, mid: 0, bot: -2.2, kt: 2, kb: 2 },
  { z: 30.0, w: 1.88, top: 2.1, mid: 0, bot: -2.16, kt: 2, kb: 2 },
  { z: 37.0, w: 1.28, top: 2.0, mid: 0.48, bot: -1.05, kt: 2, kb: 2 },
  { z: 42.0, w: 0.62, top: 1.78, mid: 0.96, bot: 0.15, kt: 2, kb: 2 },
  { z: POST, w: 0.2, top: 1.5, mid: 1.24, bot: 0.98, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [21.6, LE + 21.6 * SLOPE], [22.2, LE + 22.2 * SLOPE + 0.5]], [[0, 24.4], [6.4, 25.0], [21.6, 32.6], [22.2, 32.6]], 1.4);
const LINES: Stripe[] = [
  { z0: 1.6, z1: 43.4, hi: (z) => 0.86 + Math.max(0, z - 32) * 0.012, lo: (z) => 0.28 + Math.max(0, z - 32) * 0.02, color: red },
  { z0: 1.8, z1: 43.0, hi: (z) => 0.18 + Math.max(0, z - 32) * 0.02, lo: (z) => 0.02 + Math.max(0, z - 32) * 0.024, color: gold },
];
const HULL: [number, number][] = [[0, 0x2b2e31], [0.9, white], [2.5, white], [4.4, 0xe4e5e1], [6.6, white], [13, 0xe4e5e1], [19, white], [25, 0xe4e5e1], [30.0, white], [37.0, 0xe4e5e1], [42.0, white]];

export const B707: Airframe = {
  key: 'b707', insignia: 'star43', scale: 0.32, offset: V(0, 0.92, -7.2), body, post: POST, metal: [0, 1.2], girth: 3.6, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [2.4, ...W.cuts, OUT],
    aileron: { x0: 15.4, x1: 20.4, chord: 0.9 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 42.0, y: 1.2, rudderY: 2.1, post: 42.4, rake: 0.36, thick: 0.36,
    elev: sharp([0.4, 38.4], [6.6, 43.0], [6.8, 44.8], [6.5, 45.0], [0.4, 42.9]),
    fin: sharp([33.0, 1.9], [36.4, 2.5], [42.1, 8.7], [44.9, 8.7], [42.35, 2.0], [42.35, 1.6], [33.0, 1.6]),
    rudder: sharp([42.45, 2.0], [45.0, 8.7], [46.4, 8.7], [44.9, 2.0]),
  },
  retract: { x: 3.35, y: -3.2, z: 23.0, r: 0.56, top: -1.4, door: bare, leg: 0.18, third: { y: -3.3, z: 5.4, r: 0.46, top: -1.7 }, more: [{ x: 3.35, y: -3.2, z: 24.4, r: 0.56, top: -1.4 }] },
  muzzles: [V(-3.4, -1.2, 15), V(3.4, -1.2, 15)],
  paint: {
    seed: 707, tape: ['#c0c6c9', '#c0c6c9'],
    top: (r, w) => {
      r.base(BARE);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.06], [0.72, 0.07]] as const) r.line((c) => { for (const x of [2.1, 6.4, 21]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [6.4, 9.2, 15.2]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.07, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [2.1, 21.8]) c.lineTo(x, at(x, 0.015)); }, 0.26, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base(BARE),
    flank: (r) => {
      r.base(BARE);
      r.rect(0, 0.1, 46, 6, { c: WHITE, r: 0.3, m: 0 });
      stripes(r, LINES);
      seams(r, [8, 13, 18, 23, 28, 33, 38], [-0.9]);
      r.text('WINGS THROUGH TIME', 16, 1.18, 0.86, RED);
      for (const z of [6.4, 31.0]) r.line((c) => c.rect(z, -0.7, 0.9, 1.75), 0.055, { c: 'rgba(20,24,28,0.55)' });
    },
    metal: (r) => { r.base({ c: '#2b2e31', r: 0.5 }); r.rect(0.95, -4, 3, 0.1, BARE); r.rect(0.95, 0.1, 3, 5, { c: WHITE, r: 0.3, m: 0 }); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.33 });
      for (let i = 0; i < 4; i++) r.fill((c) => { const y = 3.2 + i * 1.3; c.moveTo(30, y - 1.6); c.lineTo(48, y + 1.1); c.lineTo(48, y + 1.75); c.lineTo(30, y - 0.95); }, { c: i % 2 ? GOLD : RED, r: 0.35 }); // rising stripes
    },
    horiz: (r) => { r.base(BARE); r.line((c) => { c.moveTo(0.6, -42.0); c.lineTo(6.5, -44.4); }, 0.07, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [bare, shade], under: shade, tailplane: bare, fin: red, rudder: [gold],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.75, 3.55, 0.04, 0.42), ...pane(body, 2.85, 3.7, 0.48, 0.84), ...pane(body, 3.15, 4.0, 0.9, 1.14),
      ...Array.from({ length: 24 }, (_, i) => pane(body, 7.8 + i * 0.96, 8.2 + i * 0.96, 1.2, 1.4, 1)).flat(),
    ], WINDOW);
    b.strut(V(0, 8.55, 43.0), V(0, 8.6, 40.6), 0.06, bare); // HF aerial
    b.fairing([ // where the wing meets the belly
      { z: 13.5, w: 0.6, top: -1.4, mid: -1.8, bot: -2.15, kt: 2, kb: 2 }, { z: 17, w: 1.95, top: -0.8, mid: -1.6, bot: -2.4, kt: 2.4, kb: 2.6 }, { z: 25, w: 1.95, top: -0.8, mid: -1.6, bot: -2.4, kt: 2.4, kb: 2.6 }, { z: 29.5, w: 0.6, top: -1.4, mid: -1.8, bot: -2.1, kt: 2, kb: 2 },
    ], bare);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [IN, OUT]) fanPod(b, s * x, Y + RISE * x - 1.25, LE + x * SLOPE - 2.7, 0.56, Y + RISE * x, bare, shade, bare);
      const p = b.at(0, s, 21.7, 0.2, true);
      b.blob(0.16, 0.13, 0.3, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
