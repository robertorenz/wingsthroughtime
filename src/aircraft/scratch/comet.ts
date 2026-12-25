import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * De Havilland Comet 4 (1958): 35.0 m span, 34.0 m long. The first jet airliner,
 * in its grown-up form: a nose as smooth as a glider's and four Avons buried
 * in the roots of the wing.
 */
const POST = 33.2, Y = -0.95, RISE = 0.055, LE = 10.2, JETS = [2.15, 3.35];
const WHITE = '#f1f2ef', NAVY = '#1b2f52', BARE = { c: '#bcc2c5', r: 0.34, m: 0.6 };
const white = 0xf1f2ef, shade = 0xdfe2e0, navy = 0x1b2f52, bare = 0xb9c0c3, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.08, top: -0.32, mid: -0.4, bot: -0.48, kt: 2, kb: 2 },
  { z: 0.7, w: 0.68, top: 0.26, mid: -0.32, bot: -0.94, kt: 2, kb: 2 },
  { z: 2.2, w: 1.18, top: 0.98, mid: -0.18, bot: -1.32, kt: 2, kb: 2 },
  { z: 4.4, w: 1.48, top: 1.46, mid: -0.04, bot: -1.52, kt: 2, kb: 2 },
  { z: 6.8, w: 1.56, top: 1.58, mid: 0, bot: -1.57, kt: 2, kb: 2 },
  { z: 22.0, w: 1.56, top: 1.58, mid: 0, bot: -1.56, kt: 2, kb: 2 },
  { z: 27.0, w: 1.1, top: 1.5, mid: 0.35, bot: -0.8, kt: 2, kb: 2 },
  { z: 31.0, w: 0.52, top: 1.3, mid: 0.74, bot: 0.14, kt: 2, kb: 2 },
  { z: POST, w: 0.16, top: 1.12, mid: 0.94, bot: 0.76, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [4.4, LE + 1.5], [16.9, LE + 7.2], [17.5, LE + 7.9]], [[0, 19.4], [4.4, 19.4], [16.9, 20.4], [17.5, 20.3]], 1.1);
const LINES: Stripe[] = [
  { z0: 1.0, z1: 32.4, hi: (z) => 0.0 + Math.max(0, z - 23) * 0.012, lo: (z) => -0.42 + Math.max(0, z - 23) * 0.02, color: navy },
];
const HULL: [number, number][] = [[0, shade], [0.7, white], [2.2, shade], [4.4, white], [6.8, shade], [12, white], [17, shade], [22.0, white], [27.0, shade], [31.0, white]];

export const COMET: Airframe = {
  key: 'comet', insignia: 'rafA', scale: 0.42, offset: V(0, 0.95, -7.0), body, post: POST, metal: [0, 1.2], girth: 2.75, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 11.4, x1: 16.4, chord: 0.8 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 31.6, y: 1.0, rudderY: 1.4, post: 31.9, rake: 0.2, thick: 0.28,
    stab: sharp([0.05, 27.9], [6.2, 29.7], [6.5, 30.1], [6.5, 31.55], [0.05, 31.55]),
    elev: sharp([0.3, 31.65], [6.5, 31.65], [6.4, 32.2], [0.4, 32.9]),
    fin: sharp([24.8, 1.45], [28.6, 1.9], [30.8, 5.7], [31.4, 6.1], [32.7, 6.1], [31.85, 1.05]),
    rudder: sharp([31.95, 1.05], [32.8, 6.1], [33.6, 6.1], [34.0, 1.5], [33.4, 1.1]),
  },
  retract: { x: 4.3, y: -2.75, z: 16.6, r: 0.42, top: -1.0, door: white, leg: 0.15, third: { y: -2.75, z: 5.0, r: 0.4, top: -1.2 }, more: [{ x: 4.3, y: -2.75, z: 17.6, r: 0.42, top: -1.0 }] },
  muzzles: [V(-5, -0.8, LE + 1.6), V(5, -0.8, LE + 1.6)],
  paint: {
    seed: 106, tape: ['#bcc2c5', '#bcc2c5'],
    top: (r, w, side) => {
      r.base(BARE);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (const x of [4.5, 17]) c.lineTo(x, at(x, 0.02)); }, 0.24, { c: '#e6e9ea', m: 0.7, r: 0.25 });
      r.line((c) => { for (const x of [1.8, 4.4, 11.2]) c.lineTo(x, at(x, 0.76)); }, 0.06, { c: 'rgba(20,24,28,0.45)' });
      if (side > 0) r.text('G-ACMT', 8.4, -7.9, 1.35, NAVY);
    },
    under: (r, _w, side) => { r.base(BARE); if (side < 0) r.text('G-ACMT', 8.4, -7.9, 1.35, NAVY); },
    flank: (r) => {
      r.base(BARE);
      r.rect(0, -0.4, 36, 5, { c: WHITE, r: 0.3, m: 0 });
      stripes(r, LINES);
      seams(r, [6, 10.5, 15, 19.5, 24, 28.5], [-0.8]);
      r.text('WINGS THROUGH TIME', 12.6, 1.0, 0.6, NAVY);
      for (const z of [5.4, 23.4]) r.line((c) => c.rect(z, -0.75, 0.8, 1.55), 0.05, { c: 'rgba(20,24,28,0.55)' });
    },
    metal: (r) => { r.base(BARE); r.rect(0, -0.4, 3, 5, { c: WHITE, r: 0.3, m: 0 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: NAVY, r: 0.33 }); r.rect(24, 4.35, 36, 4.6, { c: '#d8a52f', r: 0.35 }); r.rect(24, 3.95, 36, 4.2, { c: WHITE, r: 0.35 }); },
    horiz: (r) => { r.base(BARE); seams(r, [3.2], []); },
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [bare, 0xaeb5b9], under: 0xaeb5b9, tailplane: bare, fin: navy, rudder: [navy],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 1.95, 2.75, 0.04, 0.4), ...pane(body, 2.05, 2.9, 0.46, 0.82), ...pane(body, 2.4, 3.3, 0.88, 1.12),
      ...Array.from({ length: 15 }, (_, i) => pane(body, 7.0 + i * 1.04, 7.42 + i * 1.04, 1.3, 1.5, 2)).flat(),
    ], WINDOW);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of JETS) {
        const z = LE + x * 0.341 - 0.35, y = Y + RISE * x - 0.02, end = x < 3 ? 19.9 : 19.7;
        const n = (at: number, w: number, h: number) => ({ z: at, w, top: y + h, mid: y, bot: y - h, kt: 2.2, kb: 2.2 });
        b.fairing([n(z, 0.5, 0.42), n(z + 0.4, 0.58, 0.52), n(z + 3, 0.6, 0.62), n(z + 6, 0.55, 0.52), n(end, 0.36, 0.36)], bare, s * x);
        b.fairing([n(z - 0.03, 0.43, 0.35), n(z + 0.3, 0.4, 0.32)], 'inside', s * x);
        b.box(0.03, 0.7, 0.04, bare, s * x, y, z - 0.04); // splitter
        b.rod(0.33, 0.6, 0x5d5a57, 'z', s * x, y, end + 0.15, 0.36);
        b.rod(0.27, 0.02, 'inside', 'z', s * x, y, end + 0.46);
        b.glow(s * x, y, end + 0.47, 0.18);
        b.flame(s * x, y, end + 0.45, 1.6, 0.16);
      }
      const p = b.at(0, s, 11.2, 0.1, true), t = (z: number, r: number) => ({ z: p.z - 2.0 + z, w: r, top: p.y + r - 0.1, mid: p.y - 0.1, bot: p.y - r - 0.1, kt: 2, kb: 2 });
      b.fairing([t(0, 0.04), t(0.7, 0.36), t(1.9, 0.46), t(3.6, 0.4), t(5.2, 0.04)], white, p.x); // fuel pod on the leading edge
      const q = b.at(0, s, 17.2, 0.3, true);
      b.blob(0.12, 0.1, 0.24, s < 0 ? 0xb0202a : 0x2f8f56, q.x, q.y, q.z);
      b.on(0);
    }
  },
};
