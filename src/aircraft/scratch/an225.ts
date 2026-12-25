import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Antonov An-225 Mriya (1988): 88.4 m span, 84 m long. The heaviest aircraft
 * ever built, and the only one of its kind: six engines, thirty-two wheels and
 * two fins set wide apart, clear of the space shuttle it was made to carry.
 */
const POST = 78.6, Y = 3.3, RISE = -0.07, ENGINES = [9.8, 18.2, 27.0], LE = 27.5, FIN = 16.3;
const WHITE = '#f3f4f2', BLUE = '#1f5fa8', GOLD = '#f0c02c', GREY = '#c3c9cc';
const white = 0xf3f4f2, shade = 0xe1e4e4, blue = 0x1f5fa8, gold = 0xf0c02c, grey = 0xb9c0c4, wing = 0xcdd3d5, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.25, top: -1.5, mid: -1.8, bot: -2.1, kt: 2, kb: 2 },
  { z: 1.4, w: 1.85, top: 0.2, mid: -1.6, bot: -3.3, kt: 2, kb: 2.1 },
  { z: 4.0, w: 2.85, top: 2.0, mid: -1.1, bot: -3.95, kt: 2, kb: 2.3 },
  { z: 6.6, w: 3.3, top: 3.5, mid: -0.7, bot: -4.1, kt: 2, kb: 2.5 },
  { z: 9.4, w: 3.55, top: 4.7, mid: -0.4, bot: -4.15, kt: 1.9, kb: 2.6 },
  { z: 13.0, w: 3.65, top: 4.95, mid: -0.3, bot: -4.15, kt: 1.9, kb: 2.6 },
  { z: 54.0, w: 3.65, top: 4.95, mid: -0.3, bot: -4.15, kt: 1.9, kb: 2.6 },
  { z: 65.0, w: 3.0, top: 4.9, mid: 1.1, bot: -1.7, kt: 2, kb: 2.2 },
  { z: 73.5, w: 1.85, top: 4.65, mid: 2.5, bot: 0.9, kt: 2, kb: 2 },
  { z: POST, w: 0.4, top: 3.95, mid: 3.5, bot: 3.05, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [9.0, LE + 7.0], [43.4, LE + 29.0], [44.2, LE + 30.4]], [[0, 46.0], [10.0, 47.3], [43.4, 60.3], [44.2, 60.5]], 2.4);
const drop = (z: number): number => Math.max(0, 9 - z) * 0.03, lift = (z: number): number => Math.max(0, z - 54) * 0.115;
const LINES: Stripe[] = [
  { z0: 1.4, z1: 75, hi: (z) => -1.0 - drop(z) + lift(z), lo: (z) => -1.75 - drop(z) + lift(z), color: blue },
  { z0: 1.4, z1: 75, hi: (z) => -1.75 - drop(z) + lift(z), lo: (z) => -2.4 - drop(z) + lift(z) * 1.02, color: gold },
];
const HULL: [number, number][] = [[0, white], [1.4, shade], [4.0, white], [6.6, shade], [9.4, white], [13, shade], [21, white], [30, shade], [38, white], [46, shade], [54, white], [65, shade], [73.5, white]];

export const AN225: Airframe = {
  key: 'an225', insignia: 'star43', scale: 0.2, offset: V(0, 0.9, -8.2), body, post: POST, metal: [0, 2], girth: 8.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.18, 0.7], taut: true, split: true, cuts: [3.6, ...W.cuts, ENGINES[2]],
    aileron: { x0: 32, x1: 42, chord: 1.7 }, sheet: 2048,
  }],
  cockpit: { z: 9, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 76.7, y: 3.6, rudderY: 1.6, post: 77.7, rake: 0.38, twin: FIN, thick: 0.6,
    stab: sharp([0.5, 67.6], [FIN, 74.2], [FIN, 76.6], [0.5, 76.6]),
    elev: sharp([0.9, 76.8], [FIN - 0.4, 76.8], [FIN - 0.4, 78.9], [0.9, 79.3]),
    fin: sharp([71.4, 3.4], [78.0, 11.2], [78.8, 11.8], [81.7, 11.8], [77.6, 1.6], [72.4, 1.6]),
    rudder: sharp([77.75, 1.6], [81.85, 11.8], [84, 11.8], [80.6, 1.6]),
  },
  retract: {
    x: 3.5, y: -5.3, z: 34.2, r: 0.64, top: -3.0, door: white, leg: 0.26,
    more: [...Array.from({ length: 6 }, (_, i) => ({ x: 3.5, y: -5.3, z: 35.9 + i * 1.7, r: 0.64, top: -3.0 })), { x: 1.1, y: -5.35, z: 9.6, r: 0.58, top: -3.2 }],
  },
  muzzles: [V(-3.5, -1.8, 9), V(3.5, -1.8, 9)],
  paint: {
    seed: 225, tape: ['#cdd3d5', '#cdd3d5'],
    top: (r, w, side) => {
      r.base({ c: '#cdd3d5', r: 0.36, m: 0.3 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.08, 0.1], [0.72, 0.11]] as const) r.line((c) => { for (const x of [3.8, 9, 26, 43]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [7, 14, 22.6, 31.6, 37]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.11, { c: 'rgba(20,24,28,0.4)' });
      r.line((c) => { for (const x of [3.6, 9, 43.4]) c.lineTo(x, at(x, 0.012)); }, 0.45, { c: '#e8ebec', m: 0.7, r: 0.25 });
      if (side > 0) r.text('AN-225', 35.5, at(35.5, 0.64), 2.1, BLUE);
    },
    under: (r, w, side) => {
      r.base({ c: GREY, r: 0.4, m: 0.3 });
      if (side < 0) r.text('AN-225', 35.5, -(w.lead(35.5) + (w.trail(35.5) - w.lead(35.5)) * 0.64), 2.1, BLUE);
    },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 });
      stripes(r, LINES);
      r.fill((c) => { for (let z = 0; z <= 80; z += 2) c.lineTo(z, -2.4 - drop(z) + lift(z) * 1.02); c.lineTo(80, -10); c.lineTo(0, -10); }, { c: GREY, r: 0.34, m: 0.3 });
      seams(r, [11, 17, 23, 29, 35, 41, 47, 53, 59, 65, 71], []);
      r.text('WINGS THROUGH TIME', 20, 1.0, 1.6, BLUE);
      for (const z of [11.4, 55.5]) r.line((c) => c.rect(z, -0.6, 1.2, 2.2), 0.08, { c: 'rgba(20,24,28,0.5)' });
      r.line((c) => { c.moveTo(8.6, -8); c.lineTo(8.6, 1.2); c.lineTo(6.2, 3.2); }, 0.09, { c: 'rgba(20,24,28,0.5)' }); // the nose lifts here
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.32 });
      r.fill((c) => { c.moveTo(70, 4.6); c.lineTo(86, 7.4); c.lineTo(86, 13); c.lineTo(70, 13); }, { c: BLUE, r: 0.32 });
      r.fill((c) => { c.moveTo(70, 3.4); c.lineTo(86, 6.2); c.lineTo(86, 7.4); c.lineTo(70, 4.6); }, { c: GOLD, r: 0.32 });
    },
    horiz: (r) => { r.base({ c: '#cdd3d5', r: 0.36, m: 0.3 }); seams(r, [4, 8, 12], []); },
  },
  low: {
    hull: HULL, belly: grey, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [wing, 0xc0c7ca], under: grey, tailplane: wing, fin: blue, rudder: [gold],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 6.9, 8.3, 0.03, 0.36), ...pane(body, 7.0, 8.4, 0.41, 0.7), ...pane(body, 7.4, 8.8, 0.75, 0.96),
      ...Array.from({ length: 6 }, (_, i) => pane(body, 13.6 + i * 1.7, 14.2 + i * 1.7, 0.8, 0.9, 1)).flat(),
    ], WINDOW);
    b.rod(0.3, 0.5, 0x5d5a57, 'z', 0, 3.5, POST + 0.1, 0.36);
    b.fairing([ // over the wing, where the shuttle sat
      { z: 23.5, w: 1.2, top: 4.9, mid: 4.4, bot: 3.6, kt: 2, kb: 2 }, { z: 29, w: 3.1, top: 5.5, mid: 4.0, bot: 2.2, kt: 2.4, kb: 2.4 }, { z: 45, w: 3.1, top: 5.5, mid: 4.0, bot: 2.2, kt: 2.4, kb: 2.4 }, { z: 53, w: 1.2, top: 4.9, mid: 4.4, bot: 3.6, kt: 2, kb: 2 },
    ], white);
    for (const s of [-1, 1] as const) {
      b.on(s);
      b.fairing([ // blister for seven pairs of wheels
        { z: 29, w: 0.4, top: -2.6, mid: -3.1, bot: -3.6, kt: 2, kb: 2 }, { z: 32.5, w: 1.25, top: -1.6, mid: -3.0, bot: -4.35, kt: 2.3, kb: 2.6 }, { z: 47.5, w: 1.25, top: -1.6, mid: -3.0, bot: -4.35, kt: 2.3, kb: 2.6 }, { z: 53, w: 0.4, top: -2.4, mid: -2.9, bot: -3.4, kt: 2, kb: 2 },
      ], grey, s * 3.25);
      for (const x of ENGINES) fanPod(b, s * x, Y + RISE * x - 2.6, LE + W.lead(x) - 5.4, 1.08, Y + RISE * x, white, 0xb4bbbf, wing);
      for (const x of [6.6, 14, 22.6, 31.4]) { // flap-track fairings
        const p = b.at(0, s, x, 0.88, false);
        b.blob(0.32, 0.46, 2.6, wing, p.x, p.y - 0.36, p.z);
      }
      const p = b.at(0, s, 43.4, 0.25, true);
      b.blob(0.26, 0.2, 0.5, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
