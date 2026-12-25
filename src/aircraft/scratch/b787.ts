import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Boeing 787-8 Dreamliner (2011): 60.1 m span, 56.7 m long. A plastic hull with
 * a smooth nose and big windows, thin wings that bow upward in flight and end
 * in long raked tips, and saw-toothed engine cowlings.
 */
const POST = 55.6, Y = -1.75, RISE = 0.07, ENG = 9.8, LE = 18.2, SLOPE = 0.66, TIP = 30.0;
const WHITE = '#f5f7f6', PINE = '#1c5a4a', MINT = '#6fb59a', BARE = '#bcc3c7';
const white = 0xf5f7f6, shade = 0xe3e8e6, pine = 0x1c5a4a, mint = 0x6fb59a, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.2, top: -0.95, mid: -1.15, bot: -1.38, kt: 2, kb: 2 },
  { z: 0.8, w: 1.1, top: -0.1, mid: -0.96, bot: -2.05, kt: 2, kb: 2 },
  { z: 2.4, w: 1.96, top: 1.12, mid: -0.56, bot: -2.6, kt: 2, kb: 2 },
  { z: 4.8, w: 2.58, top: 2.36, mid: -0.2, bot: -2.9, kt: 2, kb: 2 },
  { z: 8.0, w: 2.88, top: 2.95, mid: 0, bot: -2.98, kt: 2, kb: 2 },
  { z: 37.0, w: 2.88, top: 2.97, mid: 0, bot: -2.96, kt: 2, kb: 2 },
  { z: 45.0, w: 2.2, top: 2.9, mid: 0.6, bot: -1.6, kt: 2, kb: 2 },
  { z: 52.0, w: 1.0, top: 2.55, mid: 1.5, bot: 0.4, kt: 2, kb: 2 },
  { z: POST, w: 0.26, top: 2.1, mid: 1.76, bot: 1.42, kt: 2, kb: 2 },
]);
const W = cranked(
  [[0, LE], [25.6, LE + 25.6 * SLOPE], [28.2, LE + 25.6 * SLOPE + 2.9], [TIP, LE + 25.6 * SLOPE + 5.4]],
  [[0, 30.6], [9.2, 31.4], [25.6, 37.9], [28.2, 39.3], [TIP, 40.9]], 1.7);
const bend = (x: number): number => 0.0026 * x * x;
const wingY = (x: number): number => Y + RISE * x + bend(x);
const wave = (z: number): number => 0.55 * Math.sin((z - 6) / 8.5) + Math.max(0, z - 38) * 0.11;
const LINES: Stripe[] = [
  { z0: 1.4, z1: 54.4, hi: (z) => -1.0 + wave(z), lo: () => -5, color: pine },
  { z0: 1.6, z1: 54.0, hi: (z) => -0.72 + wave(z), lo: (z) => -1.0 + wave(z), color: mint },
];
const HULL: [number, number][] = [[0, white], [0.8, white], [2.4, shade], [4.8, white], [8.0, white], [12, shade], [16, white], [20, shade], [24, white], [28, shade], [32, white], [37.0, shade], [41, white], [45.0, shade], [48.5, white], [52.0, shade]];

export const B787: Airframe = {
  key: 'b787', insignia: 'star43', scale: 0.245, offset: V(0, 0.98, -6.7), body, post: POST, metal: [0, 1.4], girth: 5, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, bend, thick: 0.09, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [3.2, ...W.cuts, 14, 20],
    aileron: { x0: 19.4, x1: 25.0, chord: 0.9 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 51.0, y: 1.6, rudderY: 3.0, post: 51.4, rake: 0.38, thick: 0.44,
    elev: sharp([0.5, 46.4], [9.6, 53.1], [9.9, 55.2], [9.5, 55.4], [0.5, 52.0]),
    fin: sharp([41.4, 2.7], [44.6, 3.6], [51.6, 11.6], [54.5, 11.6], [51.35, 3.0], [51.35, 2.3], [41.4, 2.3]),
    rudder: sharp([51.45, 3.05], [54.6, 11.6], [56.4, 11.6], [54.6, 3.05]),
  },
  retract: {
    x: 4.9, y: -5.0, z: 28.6, r: 0.66, top: -1.6, door: white, leg: 0.24, third: { y: -5.1, z: 6.0, r: 0.52, top: -2.4 },
    more: [{ x: 4.9, y: -5.0, z: 30.1, r: 0.66, top: -1.6 }],
  },
  muzzles: [V(-3.4, -1.7, 18), V(3.4, -1.7, 18)],
  paint: {
    seed: 787, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#cbd1d3', r: 0.36, m: 0.2 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.06], [0.74, 0.07]] as const) r.line((c) => { for (const x of [3.3, 9.2, 25.2]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [9.2, 12.2, 19.2]) r.line((c) => { c.moveTo(x, at(x, 0.74)); c.lineTo(x, at(x, 1)); }, 0.07, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [3.3, 25.4]) c.lineTo(x, at(x, 0.015)); }, 0.28, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base({ c: '#c5cbce', r: 0.4, m: 0.2 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.26 });
      stripes(r, LINES);
      seams(r, [12.4, 24.6, 37.0, 46.0], []); // the barrels it is joined from
      r.text('WINGS THROUGH TIME', 19.6, 2.0, 1.15, PINE);
      for (const z of [7.4, 29.4, 43.4]) r.line((c) => c.rect(z, -0.4, 1.05, 2.3), 0.06, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.26 }); },
    vert: (r) => {
      r.base({ c: PINE, r: 0.33 });
      for (let i = 0; i < 4; i++) r.line((c) => { c.moveTo(41, 3.4 + i * 1.5); c.quadraticCurveTo(50, 3.2 + i * 2.1, 58, 7.2 + i * 1.75); }, 0.5 - i * 0.08, { c: i % 2 ? WHITE : MINT, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#cbd1d3', r: 0.36, m: 0.2 }); r.line((c) => { c.moveTo(0.8, -51.0); c.lineTo(9.5, -54.6); }, 0.07, { c: 'rgba(20,24,28,0.42)' }); },
  },
  low: {
    hull: HULL, belly: pine, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [0xccd2d4, 0xbec5c8], under: bare, tailplane: 0xccd2d4, fin: pine, rudder: [mint],
  },
  fit: (b) => {
    b.facets([ // four wide panes round the brow
      ...pane(body, 2.75, 4.1, 0.04, 0.52), ...pane(body, 2.95, 4.5, 0.58, 1.0),
      ...Array.from({ length: 31 }, (_, i) => pane(body, 9.0 + i * 1.12, 9.52 + i * 1.12, 1.16, 1.37, 1)).flat(),
    ], WINDOW);
    b.rod(0.2, 0.5, 0x5d5a57, 'z', 0, 1.76, POST + 0.15, 0.26);
    b.fairing([
      { z: 16.4, w: 1.0, top: -2.0, mid: -2.6, bot: -2.98, kt: 2, kb: 2 }, { z: 20.4, w: 3.0, top: -1.1, mid: -2.2, bot: -3.4, kt: 2.4, kb: 2.6 }, { z: 31.4, w: 3.0, top: -1.1, mid: -2.2, bot: -3.4, kt: 2.4, kb: 2.6 }, { z: 37.4, w: 1.0, top: -2.0, mid: -2.6, bot: -2.95, kt: 2, kb: 2 },
    ], shade);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = wingY(ENG), y = wy - 1.95, z = LE + ENG * SLOPE - 5.3, k = 1.22;
      fanPod(b, s * ENG, y, z, k, wy, white, bare, shade);
      for (let i = 0; i < 16; i++) { // chevrons round the back of the cowling
        const a = (i * Math.PI) / 8, p = (r: number, dz: number) => V(s * ENG + r * k * Math.cos(a), y + r * k * Math.sin(a), z + dz * k);
        b.strut(p(1.13, 3.4), p(1.03, 4.05), 0.13 * k, white, 1.6);
      }
      for (const x of [6.4, 13.4, 18.4]) {
        const p = b.at(0, s, x, 0.9, false);
        b.blob(0.2, 0.28, 1.7, 0xbec5c8, p.x, p.y - 0.22, p.z);
      }
      const p = b.at(0, s, 26.6, 0.12, true);
      b.blob(0.18, 0.13, 0.34, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
