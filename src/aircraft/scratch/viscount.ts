import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, skinPoint, stripeArt, stripes, turboPod, type Stripe } from './parts';

/**
 * Vickers Viscount 810 (1957; the first flew in 1948): 28.56 m span, 26.11 m long.
 * The first airliner with turboprops: four slim Darts that hummed, a tailplane
 * tilted up out of their way, and oval windows as big as doors.
 */
const POST = 23.6, IN = 4.35, OUT = 8.2, LE = 8.5, Y = -0.95, RISE = 0.09, TIP = 14.28;
const WHITE = '#f4f3ee', RED = '#b5292a', GREY = '#c3c9cc', INK = '#22303c';
const white = 0xf4f3ee, shade = 0xe3e3dd, red = 0xb5292a, bare = 0xc3c9cc, WINDOW = 0x2a3a45;
const body = sections([
  oval(0, 0.14, -0.3, -0.62), oval(0.6, 0.68, 0.18, -1.06, -0.4), oval(1.6, 1.14, 0.78, -1.44, -0.26), oval(2.9, 1.46, 1.42, -1.6, -0.08), oval(4.4, 1.62, 1.64, -1.64, 0), oval(16.0, 1.62, 1.64, -1.62, 0), oval(19.6, 1.24, 1.58, -0.94, 0.3), oval(22.0, 0.66, 1.4, -0.12, 0.62), oval(POST, 0.22, 1.22, 0.52, 0.86),
]);
const W = cranked([[0, LE], [2, LE + 0.12], [13.7, LE + 2.3], [TIP, LE + 2.9]], [[0, 13.7], [2, 13.6], [13.7, 12.6], [TIP, 12.4]], 0.9);
const LINES: Stripe[] = [
  { z0: 0.9, z1: 23, hi: (z) => 0.02 + Math.max(0, z - 16) * 0.075, lo: (z) => -0.34 + Math.max(0, z - 16) * 0.09, color: red },
  { z0: 1.4, z1: 22.6, hi: (z) => -0.42 + Math.max(0, z - 16) * 0.095, lo: (z) => -0.52 + Math.max(0, z - 16) * 0.1, color: 0x22303c },
  { z0: 3.4, z1: 21, hi: () => -0.7, lo: () => -4, color: bare },
];
const HULL: [number, number][] = [[0, white], [0.6, white], [1.6, shade], [2.9, white], [4.4, white], [7.2, shade], [10, white], [13, shade], [16, white], [19.6, shade], [22, white]];
const wingY = (x: number): number => Y + x * RISE;
const podY = (x: number): number => wingY(x) + 0.08;
const podZ = (x: number): number => LE + x * 0.186 - 2.75;

export const VISCOUNT: Airframe = {
  key: 'viscount', insignia: 'star43', scale: 0.46, offset: V(0, 0.98, -5.2), body, post: POST, metal: [0, 1.0], girth: 2.9, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.13, camber: 0.012, spars: [0.22, 0.7], taut: true, split: true, cuts: [IN, OUT, ...W.cuts], aileron: { x0: 9.4, x1: 13.4, chord: 0.62 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 22.6, y: 1.0, rudderY: 1.2, thick: 0.2, droop: -0.26,
    stab: sharp([0.1, 20.2], [5.5, 21.3], [5.7, 21.6], [5.7, 22.57], [0.1, 22.57]),
    elev: sharp([0.3, 22.63], [5.7, 22.63], [5.6, 23.1], [0.5, 23.9]),
    fin: [[16.6, 1.55, 1], [19.4, 2.1, 1], [21.0, 4.3], [21.9, 5.2], [22.6, 5.45], [POST - 0.03, 5.5, 1], [POST - 0.03, 1.0, 1]],
    rudder: [[POST + 0.03, 0.9, 1], [POST + 0.03, 5.5, 1], [POST + 0.7, 5.3], [POST + 1.3, 4.2], [POST + 1.6, 2.6], [POST + 1.5, 1.4], [POST + 1.0, 0.9]],
  },
  retract: { x: IN, y: -2.55, z: 11.0, r: 0.5, top: -0.8, door: bare, leg: 0.13, third: { y: -2.65, z: 2.7, r: 0.36, top: -1.3 }, more: [{ x: IN + 0.55, y: -2.55, z: 11.0, r: 0.5, top: -0.8 }] },
  muzzles: [V(-2, -0.9, 8), V(2, -0.9, 8)],
  prop: { radius: 1.52, z: podZ(IN) - 0.12, x: IN, y: podY(IN), outer: { x: OUT, y: podY(OUT), z: podZ(OUT) - 0.12 }, blades: 4, tip: 0xe9e4d6 },
  paint: {
    seed: 1948, tape: [GREY, GREY],
    top: (r, w) => {
      r.base({ c: '#c9cfd2', r: 0.36, m: 0.35 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.12, 0.72]) r.line((c) => { c.moveTo(1.9, at(1.9, f)); c.lineTo(13.4, at(13.4, f)); }, 0.05, { c: 'rgba(20,24,28,0.42)' });
      for (const x of [IN, OUT]) r.rect(x - 0.5, at(x, 1), x + 0.5, at(x, 0.4), { c: '#8b9094', r: 0.6 });
    },
    under: (r) => r.base({ c: '#c3c9cc', r: 0.4, m: 0.35 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); seams(r, [4.6, 8.4, 12.2, 16.0, 19.4], []);
      r.text('WINGS THROUGH TIME', 10.0, 1.24, 0.5, RED);
      for (const z of [4.5, 17.4]) r.line((c) => c.ellipse(z + 0.35, 0.18, 0.44, 0.84, 0, 0, 7), 0.05, { c: 'rgba(20,24,28,0.55)' }); // the doors were oval too
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.32 }); for (let i = 0; i < 4; i++) r.rect(16, 3.0 + i * 0.52, 26, 3.3 + i * 0.52, { c: i % 2 ? INK : RED, r: 0.34 }); },
    horiz: (r) => r.base({ c: '#c9cfd2', r: 0.36, m: 0.35 }),
  },
  low: {
    hull: HULL, belly: bare, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.slice(0, 2).map((l) => ({ ...l, z0: 1.6 }))),
    wing: [0xc9cfd2, 0xb9c0c4], under: bare, tailplane: 0xc9cfd2, fin: white, rudder: [red],
  },
  fit: (b) => {
    for (const p of b.props) b.turned([[0.01, -0.62], [0.1, -0.5], [0.2, -0.26], [0.27, 0.02], [0.29, 0.16]], white, 0, p);
    b.facets([...pane(body, 1.75, 2.45, 0.04, 0.42), ...pane(body, 1.8, 2.5, 0.48, 0.84), ...pane(body, 2.0, 2.75, 0.9, 1.16)], WINDOW);
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 10; i++) { const p = skinPoint(body, 6.1 + i * 1.12, 1.32 * s); b.blob(0.05, 0.36, 0.25, WINDOW, p.x, p.y, p.z); }
      b.on(s);
      for (const x of [IN, OUT]) turboPod(b, s * x, podY(x), podZ(x), x === IN ? 1.36 : 1.22, 0xd3d8da);
      const p = b.at(0, s, 13.8, 0.2, true); b.blob(0.1, 0.07, 0.2, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
    b.strut(V(0, 1.6, 6.4), V(0, 2.05, 6.7), 0.03, white, 3);
  },
};
