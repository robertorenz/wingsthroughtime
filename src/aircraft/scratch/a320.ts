import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Airbus A320 (1988): 33.9 m span, 37.6 m long. A shade fatter than a 737, with
 * a blunt round nose, longer legs, round engines hung further out, and small
 * arrow-shaped fences on the wingtips.
 */
const POST = 37.2, Y = -1.25, RISE = 0.095, ENG = 5.75, LE = 11.9, SLOPE = 0.51, TIP = 16.75;
const WHITE = '#f6f5f1', RUST = '#c8502b', SLATE = '#33424d', SAND = '#e6b65a', BARE = '#bcc3c7';
const white = 0xf6f5f1, shade = 0xe5e5e1, rust = 0xc8502b, slate = 0x33424d, sand = 0xe6b65a, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.2, top: -0.44, mid: -0.64, bot: -0.86, kt: 2, kb: 2 },
  { z: 0.4, w: 0.8, top: 0.04, mid: -0.58, bot: -1.34, kt: 2, kb: 2 },
  { z: 1.4, w: 1.36, top: 0.78, mid: -0.38, bot: -1.8, kt: 2, kb: 2 },
  { z: 2.9, w: 1.78, top: 1.78, mid: -0.14, bot: -2.04, kt: 2, kb: 2 },
  { z: 4.8, w: 1.98, top: 2.07, mid: 0, bot: -2.08, kt: 2, kb: 2 },
  { z: 24.0, w: 1.98, top: 2.07, mid: 0, bot: -2.07, kt: 2, kb: 2 },
  { z: 30.0, w: 1.58, top: 2.05, mid: 0.36, bot: -1.2, kt: 2, kb: 2 },
  { z: 35.0, w: 0.76, top: 1.86, mid: 0.94, bot: 0.06, kt: 2, kb: 2 },
  { z: POST, w: 0.22, top: 1.52, mid: 1.24, bot: 0.96, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [TIP, LE + TIP * SLOPE]], [[0, 19.9], [6.4, 20.2], [TIP, 22.0]], 1.2);
const climb = (z: number): number => Math.max(0, z - 24) * 0.09;
const LINES: Stripe[] = [
  { z0: 1.0, z1: 36.6, hi: (z) => -0.52 + climb(z), lo: (z) => -0.86 + climb(z), color: rust },
  { z0: 1.0, z1: 36.6, hi: (z) => -0.92 + climb(z), lo: (z) => -1.08 + climb(z), color: sand },
];
const HULL: [number, number][] = [[0, white], [0.4, white], [1.4, shade], [2.9, white], [4.8, white], [11, shade], [17, white], [24.0, shade], [30.0, white], [35.0, shade]];

export const A320: Airframe = {
  key: 'a320', insignia: 'star43', scale: 0.36, offset: V(0, 0.98, -6.3), body, post: POST, metal: [0, 1.2], girth: 3.5, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [2.3, ...W.cuts],
    aileron: { x0: 12.9, x1: 16.1, chord: 0.62 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 34.4, y: 1.1, rudderY: 2.1, post: 34.3, rake: 0.33, thick: 0.32,
    elev: sharp([0.4, 31.2], [6.0, 35.2], [6.2, 36.7], [6.0, 36.9], [0.4, 35.0]),
    fin: sharp([28.6, 1.9], [30.0, 2.4], [34.9, 8.2], [36.3, 8.2], [34.25, 2.1], [34.25, 1.6], [28.6, 1.6]),
    rudder: sharp([34.32, 2.15], [36.36, 8.2], [37.6, 8.2], [36.6, 2.15]),
  },
  retract: { x: 3.8, y: -3.35, z: 17.8, r: 0.57, top: -1.2, door: bare, leg: 0.17, third: { y: -3.5, z: 5.0, r: 0.4, top: -1.6 } },
  muzzles: [V(-2.7, -1.2, 12), V(2.7, -1.2, 12)],
  paint: {
    seed: 320, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c6ccd0', r: 0.36, m: 0.35 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.05], [0.72, 0.06]] as const) r.line((c) => { for (const x of [2.3, 6.4, 16.2]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [6.4, 9.6, 12.8]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.06, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [2.3, 16.6]) c.lineTo(x, at(x, 0.015)); }, 0.22, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base({ c: '#c0c6c9', r: 0.4, m: 0.35 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 });
      r.rect(0, -8, 40, -1.4, { c: '#d3d8d9', r: 0.35 });
      seams(r, [7, 11.5, 16, 20.5, 25, 29.5, 33], [-1.4]);
      stripes(r, LINES);
      r.text('WINGS THROUGH TIME', 13.6, 1.38, 0.76, SLATE);
      for (const z of [5.1, 27.3]) r.line((c) => c.rect(z, -0.45, 0.88, 1.75), 0.05, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); seams(r, [1.1], []); },
    vert: (r) => {
      r.base({ c: RUST, r: 0.33 });
      r.fill((c) => c.arc(34.9, 4.7, 1.25, 0, 7), { c: SAND, r: 0.35 }); // a sun over low hills
      r.fill((c) => { c.moveTo(27, 1); c.lineTo(27, 2.6); c.quadraticCurveTo(33, 5.0, 40, 3.4); c.lineTo(40, 1); }, { c: SLATE, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#c6ccd0', r: 0.36, m: 0.35 }); r.line((c) => { c.moveTo(0.6, -34.2); c.lineTo(6.0, -36.4); }, 0.06, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, belly: 0xd3d8d9, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [0xc9cfd3, 0xbbc2c6], under: bare, tailplane: 0xc9cfd3, fin: rust, rudder: [slate],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 1.62, 2.4, 0.04, 0.44), ...pane(body, 1.68, 2.5, 0.5, 0.88), ...pane(body, 1.95, 2.8, 0.94, 1.18),
      ...Array.from({ length: 26 }, (_, i) => pane(body, 6.6 + i * 0.79, 6.94 + i * 0.79, 1.18, 1.36, 1)).flat(),
    ], WINDOW);
    b.rod(0.17, 0.4, 0x5d5a57, 'z', 0, 1.24, POST + 0.1, 0.22);
    b.fairing([
      { z: 10.8, w: 0.6, top: -1.4, mid: -1.8, bot: -2.06, kt: 2, kb: 2 }, { z: 13.2, w: 2.08, top: -0.7, mid: -1.5, bot: -2.4, kt: 2.4, kb: 2.8 }, { z: 20.6, w: 2.08, top: -0.7, mid: -1.5, bot: -2.4, kt: 2.4, kb: 2.8 }, { z: 24.4, w: 0.6, top: -1.4, mid: -1.75, bot: -2.04, kt: 2, kb: 2 },
    ], 0xd3d8d9);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = Y + RISE * ENG;
      fanPod(b, s * ENG, wy - 1.3, LE + ENG * SLOPE - 3.1, 0.82, wy, white, bare, shade);
      for (const x of [3.6, 8.2, 11.6]) {
        const p = b.at(0, s, x, 0.88, false);
        b.blob(0.15, 0.22, 1.2, 0xbbc2c6, p.x, p.y - 0.18, p.z);
      }
      const t = b.at(0, s, TIP - 0.1, 0.5, true), z = LE + TIP * SLOPE; // arrowhead fence, half above and half below
      b.facets([[V(0.05, t.y, z - 0.1), V(0.05, t.y + 0.95, z + 1.3), V(0.05, t.y + 0.95, z + 1.75), V(0.05, t.y, z + 1.6), V(0.05, t.y - 0.85, z + 1.7), V(0.05, t.y - 0.85, z + 1.3)]], rust, s * TIP);
      b.blob(0.11, 0.09, 0.22, s < 0 ? 0xb0202a : 0x2f8f56, s * (TIP - 0.2), t.y, z + 0.1);
      b.on(0);
    }
  },
};
