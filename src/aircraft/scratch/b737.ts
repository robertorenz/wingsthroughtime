import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Boeing 737-800 (1997): 35.8 m span, 39.5 m long. Short legs, so the engines
 * sit well forward of the wing and are flattened underneath to clear the
 * ground; a kinked dorsal fin, and wingtips that curl upward.
 */
const POST = 38.6, Y = -1.2, RISE = 0.105, ENG = 4.83, LE = 13.1, SLOPE = 0.52, CURL = 16.7;
const WHITE = '#f4f5f3', BLUE = '#1d4f91', SKY = '#4c9fd0', BARE = '#bcc3c7';
const white = 0xf4f5f3, shade = 0xe3e6e6, blue = 0x1d4f91, sky = 0x4c9fd0, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.12, top: -0.5, mid: -0.62, bot: -0.76, kt: 2, kb: 2 },
  { z: 0.7, w: 0.76, top: 0.06, mid: -0.54, bot: -1.24, kt: 2, kb: 2 },
  { z: 1.9, w: 1.28, top: 0.8, mid: -0.36, bot: -1.68, kt: 2, kb: 2 },
  { z: 3.3, w: 1.64, top: 1.72, mid: -0.16, bot: -1.92, kt: 2, kb: 2 },
  { z: 5.2, w: 1.88, top: 2.0, mid: 0, bot: -2.02, kt: 2, kb: 2 },
  { z: 25.0, w: 1.88, top: 2.0, mid: 0, bot: -2.0, kt: 2, kb: 2 },
  { z: 31.0, w: 1.5, top: 1.97, mid: 0.36, bot: -1.12, kt: 2, kb: 2 },
  { z: 36.0, w: 0.72, top: 1.76, mid: 0.9, bot: 0.12, kt: 2, kb: 2 },
  { z: POST, w: 0.18, top: 1.44, mid: 1.2, bot: 0.96, kt: 2, kb: 2 },
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked(
  [[0, LE], [CURL, lead(CURL)], [17.1, lead(17.1) + 0.12], [17.45, lead(17.45) + 0.5], [17.75, lead(17.75) + 1.2], [17.9, lead(17.9) + 1.75]],
  [[0, 21.4], [5.6, 21.6], [CURL, 23.6], [17.45, 24.25], [17.9, 25.0]], 1.2);
/** The last metre of the wing turns up into a blended winglet. */
const bend = (x: number): number => 2.35 * (Math.max(0, x - CURL) / 1.2) ** 1.9;
const swoop = (z: number): number => Math.max(0, (z - 21) / 15) ** 2;
const LINES: Stripe[] = [
  { z0: 19, z1: 38, hi: (z) => -1.5 + swoop(z) * 3.0, lo: () => -3.2, color: blue },
  { z0: 19, z1: 37.4, hi: (z) => -1.28 + swoop(z) * 3.2, lo: (z) => -1.5 + swoop(z) * 3.0, color: sky },
];
const HULL: [number, number][] = [[0, white], [0.7, white], [1.9, shade], [3.3, white], [5.2, white], [12, shade], [19, white], [25.0, shade], [28, white], [31.0, shade], [33.5, white], [36.0, white]];

export const B737: Airframe = {
  key: 'b737', insignia: 'star43', scale: 0.35, offset: V(0, 0.76, -6.5), body, post: POST, metal: [0, 1.4], girth: 3.4, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, bend, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [2.2, ...W.cuts],
    aileron: { x0: 12.6, x1: 16.2, chord: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 35.6, y: 1.05, rudderY: 2.0, post: 35.7, rake: 0.31, thick: 0.32,
    elev: sharp([0.4, 32.4], [6.9, 37.0], [7.15, 38.5], [6.9, 38.7], [0.4, 36.4]),
    fin: sharp([26.6, 1.85], [30.6, 2.75], [36.0, 8.9], [37.86, 8.9], [35.65, 2.0], [35.65, 1.5], [26.6, 1.5]),
    rudder: sharp([35.72, 2.05], [37.92, 8.9], [39.3, 8.9], [38.0, 2.05]),
  },
  retract: { x: 2.86, y: -2.85, z: 19.4, r: 0.55, top: -1.2, door: bare, leg: 0.17, third: { y: -2.95, z: 4.2, r: 0.42, top: -1.6 } },
  muzzles: [V(-2.6, -1.2, 13), V(2.6, -1.2, 13)],
  paint: {
    seed: 737, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c6ccd0', r: 0.36, m: 0.35 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.05], [0.72, 0.06]] as const) r.line((c) => { for (const x of [2.2, 5.6, 16.2]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [5.6, 9.2, 12.4]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.06, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [2.2, 16.6]) c.lineTo(x, at(x, 0.015)); }, 0.22, { c: '#e8ebec', m: 0.7, r: 0.22 });
      r.rect(17.05, -40, 18.2, 1, { c: BLUE, r: 0.35, m: 0 });
    },
    under: (r) => { r.base({ c: '#c0c6c9', r: 0.4, m: 0.35 }); r.rect(17.05, -40, 18.2, 1, { c: BLUE, r: 0.35, m: 0 }); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 });
      seams(r, [7.5, 12, 16.5, 21, 25.5, 30, 34], [-0.9]);
      stripes(r, LINES);
      r.text('WINGS THROUGH TIME', 14.4, 1.34, 0.74, BLUE);
      for (const z of [5.5, 28.6]) r.line((c) => c.rect(z, -0.62, 0.86, 1.8), 0.05, { c: 'rgba(20,24,28,0.5)' });
      r.line((c) => c.rect(16.6, 0.15, 0.5, 0.95), 0.045, { c: 'rgba(20,24,28,0.5)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [1.3], []); },
    vert: (r) => {
      r.base({ c: BLUE, r: 0.33 });
      r.fill((c) => { c.moveTo(26, 2.6); c.lineTo(41, 5.2); c.lineTo(41, 6.5); c.lineTo(26, 2.9); }, { c: SKY, r: 0.35 });
      r.fill((c) => { c.moveTo(28, 3.7); c.lineTo(41, 7.1); c.lineTo(41, 7.6); c.lineTo(28, 3.9); }, { c: WHITE, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#c6ccd0', r: 0.36, m: 0.35 }); r.line((c) => { c.moveTo(0.6, -35.6); c.lineTo(6.9, -38.1); }, 0.06, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [0xc9cfd3, 0xbbc2c6], under: bare, tailplane: 0xc9cfd3, fin: blue, rudder: [sky],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.05, 2.85, 0.04, 0.42), ...pane(body, 2.12, 2.95, 0.48, 0.86), ...pane(body, 2.4, 3.25, 0.93, 1.2),
      ...Array.from({ length: 28 }, (_, i) => pane(body, 6.9 + i * 0.78, 7.22 + i * 0.78, 1.18, 1.36, 1)).flat(),
    ], WINDOW);
    b.rod(0.14, 0.4, 0x5d5a57, 'z', 0, 1.2, POST + 0.1, 0.18); // auxiliary power unit
    b.fairing([ // where the wing meets the belly
      { z: 12.4, w: 0.6, top: -1.4, mid: -1.75, bot: -2.0, kt: 2, kb: 2 }, { z: 15, w: 1.95, top: -0.7, mid: -1.5, bot: -2.25, kt: 2.4, kb: 2.6 }, { z: 21.5, w: 1.95, top: -0.7, mid: -1.5, bot: -2.25, kt: 2.4, kb: 2.6 }, { z: 25.4, w: 0.6, top: -1.4, mid: -1.7, bot: -1.96, kt: 2, kb: 2 },
    ], shade);
    b.facets([[V(0.03, 1.95, 11.4), V(0.03, 2.4, 11.75), V(0.03, 2.4, 11.95), V(0.03, 1.95, 12.1)]], white); // aerial
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = Y + RISE * ENG;
      fanPod(b, s * ENG, wy - 0.98, lead(ENG) - 3.5, 0.74, wy, white, bare, shade, 0.88);
      for (const x of [3.4, 7.2, 10.6]) { // flap-track fairings
        const p = b.at(0, s, x, 0.88, false);
        b.blob(0.14, 0.2, 1.15, 0xbbc2c6, p.x, p.y - 0.16, p.z);
      }
      const p = b.at(0, s, 16.6, 0.12, true);
      b.blob(0.12, 0.1, 0.22, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
