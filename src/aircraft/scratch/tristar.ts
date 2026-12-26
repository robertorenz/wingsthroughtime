import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, oval, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Lockheed L-1011 TriStar (1972): 47.4 m span, 54.2 m long. Three engines, the
 * third at the end of the body and fed by a curved duct over the roof; and an
 * autopilot that could land it in thick fog.
 */
const POST = 48.6, Y = -1.85, RISE = 0.09, ENG = 8.2, LE = 17.4, SLOPE = 0.76, TIP = 23.67, HIGH = 4.3;
const WHITE = '#f4f3ec', TEAL = '#1b6f7a', DEEP = '#12404f', GOLD = '#e0a92f', BARE = '#bcc3c7';
const white = 0xf4f3ec, shade = 0xe3e3dc, teal = 0x1b6f7a, deep = 0x12404f, gold = 0xe0a92f, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.25, -0.85, -1.35, -1.1), oval(0.9, 1.3, 0.05, -2.1, -0.9), oval(2.6, 2.15, 1.5, -2.66, -0.46), oval(5.2, 2.78, 2.6, -2.92, -0.12), oval(8.4, 2.98, 2.98, -2.98, 0), oval(34, 2.98, 3.0, -2.96, 0), oval(40, 2.5, 3.0, -1.9, 0.5), oval(45, 1.75, 2.95, -0.3, 1.3), oval(POST, 1.3, 2.9, 0.4, 1.65),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [22.9, lead(22.9)], [TIP, lead(TIP) + 0.7]], [[0, 30.0], [8.4, 30.8], [22.9, 37.6], [TIP, 38.0]], 1.6);
const lift = (z: number): number => Math.max(0, (z - 32) / 14) ** 2 * 1.5;
const band = (hi: number, lo: number, color: number, z0: number): Stripe => ({ z0, z1: 48.4, hi: (z) => hi + lift(z), lo: (z) => lo + lift(z), color });
const LINES: Stripe[] = [band(0.86, -0.1, teal, 1.2), band(-0.1, -0.4, gold, 1.1), band(-0.4, -1.0, deep, 1.0)];
const HULL: [number, number][] = [[0, white], [0.9, white], [2.6, shade], [5.2, white], [8.4, white], [14, shade], [20, white], [26, shade], [31, white], [34, shade], [40, white], [45, shade]];

export const TRISTAR: Airframe = {
  key: 'tristar', insignia: 'star43', scale: 0.28, offset: V(0, 0.98, -7.4), body, post: POST, metal: [0, 1.6], girth: 5.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [3.3, ...W.cuts, 16],
    aileron: { x0: 16.4, x1: 22.2, chord: 0.9 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 46.6, y: 1.5, rudderY: 4.2, post: 47.6, rake: 0.37, thick: 0.46,
    elev: sharp([1.2, 42.4], [10.5, 49.0], [10.9, 50.7], [10.4, 51.0], [1.2, 47.6]),
    fin: sharp([39.4, 2.6], [40.4, 5.1], [46.4, 11.2], [52.25, 11.2], [52.2, 11.12], [50.16, 11.12], [47.55, 4.1], [47.2, 2.6]),
    rudder: sharp([47.64, 4.25], [50.2, 11.1], [52.2, 11.1], [50.2, 4.25]),
  },
  retract: {
    x: 5.4, y: -4.6, z: 27.2, r: 0.66, top: -1.8, door: bare, leg: 0.26, third: { y: -4.7, z: 6.0, r: 0.5, top: -2.6 },
    more: [{ x: 5.4, y: -4.6, z: 28.9, r: 0.66, top: -1.8 }],
  },
  muzzles: [V(-3.6, -1.8, 17), V(3.6, -1.8, 17)],
  paint: {
    seed: 1011, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c8ced1', r: 0.36, m: 0.3 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.06], [0.72, 0.07]] as const) r.line((c) => { for (const x of [3.4, 8.4, 22.6]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [8.4, 11.6, 16.2]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.07, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [3.4, 22.8]) c.lineTo(x, at(x, 0.015)); }, 0.28, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base({ c: '#c1c7ca', r: 0.4, m: 0.3 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES);
      r.rect(1, -6, 39, -2.2, { c: BARE, r: 0.35, m: 0.35 });
      seams(r, [11, 17, 23, 29, 35, 41], []);
      r.text('WINGS THROUGH TIME', 14.2, 2.0, 1.1, DEEP);
      for (const z of [7.0, 13.4, 25.2, 36.2]) r.line((c) => c.rect(z, -0.6, 1.1, 2.3), 0.07, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: DEEP, r: 0.33 });
      r.fill((c) => { c.moveTo(38, 4.8); c.lineTo(56, 8.6); c.lineTo(56, 10.6); c.lineTo(38, 6.6); }, { c: TEAL, r: 0.35 });
      r.fill((c) => { c.moveTo(38, 4.2); c.lineTo(56, 8.0); c.lineTo(56, 8.6); c.lineTo(38, 4.8); }, { c: GOLD, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#c8ced1', r: 0.36, m: 0.3 }); r.line((c) => { c.moveTo(1.5, -46.6); c.lineTo(10.3, -50.2); }, 0.08, { c: 'rgba(20,24,28,0.42)' }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.map((l) => ({ ...l, z0: 2.6 }))),
    wing: [0xc9cfd2, 0xbbc2c6], under: bare, tailplane: 0xc9cfd2, fin: teal, rudder: [deep],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.5, 3.6, 0.04, 0.42), ...pane(body, 2.6, 3.75, 0.48, 0.84), ...pane(body, 2.95, 4.05, 0.9, 1.16),
      ...Array.from({ length: 28 }, (_, i) => pane(body, 8.8 + i * 1.0, 9.24 + i * 1.0, 1.2, 1.38, 1)).flat(),
    ], WINDOW);
    b.fairing([oval(15.8, 1.0, -2.0, -2.98, -2.6), oval(19.2, 3.1, -1.2, -3.36, -2.3), oval(30.4, 3.1, -1.2, -3.36, -2.3), oval(35.6, 1.0, -2.0, -2.94, -2.6)], bare);
    // ---- the third engine: a mouth on the roof, a bend, and the hot end in the tail
    b.fairing([oval(37.6, 1.36, HIGH + 1.3, HIGH - 1.32, HIGH), oval(38.4, 1.5, HIGH + 1.42, HIGH - 1.7, HIGH), oval(41.6, 1.42, HIGH + 1.0, 1.4, HIGH - 0.4), oval(45, 1.36, HIGH - 0.1, 0.8, 2.9), oval(47.4, 1.3, 3.3, 0.6, 2.0)], white);
    b.rod(1.38, 0.3, 'alu', 'z', 0, HIGH, 37.7, 1.3); b.rod(1.2, 0.05, 'inside', 'z', 0, HIGH, 37.54);
    b.fairing([oval(47.4, 1.36, 3.1, 0.38, 1.74), oval(49.4, 1.24, 3.0, 0.5, 1.75), oval(51.2, 1.0, 2.76, 0.76, 1.76)], bare);
    b.rod(0.86, 0.03, 'inside', 'z', 0, 1.76, 51.2); b.rod(0.5, 1.0, 0x5d5a57, 'z', 0, 1.76, 51.6, 0.62); b.glow(0, 1.76, 52.13, 0.34); b.flame(0, 1.76, 52.2, 2.4, 0.32);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = Y + RISE * ENG;
      fanPod(b, s * ENG, wy - 1.9, lead(ENG) - 4.6, 0.96, wy, white, bare, shade);
      for (const x of [5.6, 10.8, 15.2]) { const p = b.at(0, s, x, 0.9, false); b.blob(0.2, 0.3, 1.6, 0xbbc2c6, p.x, p.y - 0.22, p.z); }
      const p = b.at(0, s, 23.1, 0.14, true); b.blob(0.18, 0.14, 0.34, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
