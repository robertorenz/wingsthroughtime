import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, oval, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Boeing 757-200 (1983): 38 m span, 47.3 m long. Slim as a pencil and
 * standing on tall legs, with two engines meant for something heavier; that is
 * why it climbs like a fighter when it is empty.
 */
const POST = 46.0, Y = -1.2, RISE = 0.085, LE = 16.4, SLOPE = 0.545, TIP = 18.95, CURL = 17.9, ENG = 6.5;
const WHITE = '#f3f3ee', GREEN = '#1c5a48', LIME = '#8fb84a', BARE = '#b7bfc3';
const white = 0xf3f3ee, shade = 0xe3e4de, green = 0x1c5a48, lime = 0x8fb84a, bare = 0xb7bfc3, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.1, -0.62, -0.86, -0.74), oval(0.7, 0.72, 0.0, -1.3, -0.64), oval(1.9, 1.26, 0.84, -1.72, -0.42), oval(3.3, 1.66, 1.72, -1.94, -0.18), oval(5.2, 1.88, 2.02, -2.06, 0),
  oval(31, 1.88, 2.02, -2.04, 0), oval(38, 1.5, 1.98, -1.1, 0.4), oval(43, 0.86, 1.82, 0.2, 1.0), oval(POST, 0.3, 1.5, 0.86, 1.18),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [CURL, lead(CURL)], [18.5, lead(18.5) + 0.2], [TIP, lead(TIP) + 1.1]], [[0, 26.4], [5.9, 26.6], [CURL, 28.6], [18.5, 28.9], [TIP, 29.4]], 1.2);
/** Blended winglets, nearly two and a half metres tall. */
const bend = (x: number): number => 2.3 * (Math.max(0, x - CURL) / (TIP - CURL)) ** 1.8;
const LINES: Stripe[] = [
  { z0: 26, z1: 44.5, hi: (z) => -1.2 + (z - 26) * 0.19, lo: (z) => -2.6 + (z - 26) * 0.16, color: green },
  { z0: 25, z1: 44.5, hi: (z) => -0.95 + (z - 26) * 0.19, lo: (z) => -1.2 + (z - 26) * 0.19, color: lime },
];
const HULL: [number, number][] = [[0, white], [0.7, white], [1.9, shade], [3.3, white], [5.2, white], [12, shade], [19, white], [26, shade], [31, white], [38, shade], [43, green]];

export const B757: Airframe = {
  key: 'b757', insignia: 'star43', scale: 0.3, offset: V(0, 0.92, -6.9), body, post: POST, metal: [0, 1.4], girth: 3.4, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, bend, thick: 0.11, camber: 0.009, spars: [0.2, 0.7], taut: true, split: true, cuts: [2.2, ...W.cuts], aileron: { x0: 13.4, x1: 17.4, chord: 0.6 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 44.0, y: 1.15, rudderY: 2.0, post: 43.4, rake: 0.42, thick: 0.32,
    stab: sharp([0.3, 40.2], [7.3, 44.5], [7.55, 45.6], [0.3, 43.4]), elev: sharp([0.7, 43.6], [7.5, 45.65], [7.5, 46.0], [0.7, 44.7]),
    fin: sharp([34.0, 1.8], [36.6, 2.7], [42.6, 9.4], [46.3, 9.4], [43.35, 2.0], [43.35, 1.4], [34.0, 1.4]),
    rudder: sharp([43.45, 2.05], [46.2, 8.9], [47.4, 8.9], [45.5, 2.05]),
  },
  retract: { x: 3.65, y: -4.15, z: 23.7, r: 0.52, top: -1.3, door: bare, leg: 0.17, third: { y: -4.2, z: 5.4, r: 0.4, top: -1.7 }, more: [{ x: 3.65, y: -4.15, z: 24.85, r: 0.52, top: -1.3 }] },
  muzzles: [V(-2.6, -1.2, 17), V(2.6, -1.2, 17)],
  paint: {
    seed: 757, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#bfc6ca', r: 0.4, m: 0.25 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.05], [0.7, 0.06]] as const) r.line((c) => { for (const x of [2.2, 5.9, 17.4]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [5.9, 9.8, 13.2]) r.line((c) => { c.moveTo(x, at(x, 0.7)); c.lineTo(x, at(x, 1)); }, 0.06, { c: 'rgba(20,24,28,0.4)' });
      r.rect(CURL + 0.1, -40, 22, 10, { c: GREEN, r: 0.35 });
    },
    under: (r) => { r.base({ c: '#b9c0c4', r: 0.42, m: 0.25 }); r.rect(CURL + 0.1, -40, 22, 10, { c: GREEN, r: 0.35 }); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.28 });
      stripes(r, LINES);
      seams(r, [7.5, 12, 16.5, 21, 25.5, 30, 34.5, 39], [-0.9]);
      r.text('WINGS THROUGH TIME', 14.2, 1.42, 0.76, GREEN);
      for (const z of [5.4, 12.0, 30.6]) r.line((c) => c.rect(z, -0.62, 0.9, 1.85), 0.05, { c: 'rgba(20,24,28,0.45)' });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.28 }); seams(r, [1.3], []); },
    vert: (r) => {
      r.base({ c: GREEN, r: 0.32 });
      for (let i = 0; i < 3; i++) r.fill((c) => { c.moveTo(33, 1.6 + i * 1.5); c.quadraticCurveTo(41, 2.6 + i * 1.7, 48, 6.0 + i * 1.6); c.lineTo(48, 5.4 + i * 1.6); c.quadraticCurveTo(41, 2.3 + i * 1.7, 33, 1.4 + i * 1.5); }, { c: i === 1 ? WHITE : LIME, r: 0.32 }); // a wind over grass
    },
    horiz: (r) => { r.base({ c: '#bfc6ca', r: 0.4, m: 0.25 }); r.line((c) => { c.moveTo(0.6, -43.5); c.lineTo(7.4, -45.6); }, 0.05, { c: 'rgba(20,24,28,0.45)' }); },
  },
  low: {
    hull: HULL, belly: shade, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [0xc2c9cd, 0xb3bbc0], under: bare, tailplane: 0xc2c9cd, fin: green, rudder: [lime],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.05, 2.85, 0.04, 0.42), ...pane(body, 2.12, 2.95, 0.48, 0.86), ...pane(body, 2.4, 3.25, 0.93, 1.2),
      ...Array.from({ length: 38 }, (_, i) => (i === 7 || i === 30 ? [] : pane(body, 6.8 + i * 0.78, 7.1 + i * 0.78, 1.18, 1.36, 1))).flat(),
    ], WINDOW);
    b.fairing([oval(15.4, 0.6, -1.5, -2.1, -1.8), oval(18.6, 1.95, -0.8, -2.4, -1.6), oval(26.6, 1.95, -0.8, -2.4, -1.6), oval(30.4, 0.6, -1.4, -2.05, -1.7)], bare);
    b.rod(0.2, 0.5, 0x5d5a57, 'z', 0, 1.18, POST + 0.15, 0.28); // auxiliary power unit
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = Y + RISE * ENG - 0.32;
      fanPod(b, s * ENG, wy - 1.42, lead(ENG) - 4.7, 0.79, wy, white, 0x8d8a84, bare);
      for (const x of [4.2, 8.4, 12.0]) { const p = b.at(0, s, x, 0.88, false); b.blob(0.15, 0.22, 1.2, 0xb3bbc0, p.x, p.y - 0.15, p.z); }
      const p = b.at(0, s, 17.7, 0.1, true);
      b.blob(0.12, 0.1, 0.24, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
