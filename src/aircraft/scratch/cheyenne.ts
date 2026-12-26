import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, spinner, stripeArt, stripes, sweptFin, turboPod, type Stripe } from './parts';

/**
 * Piper PA-42 Cheyenne 400 (1984; the PA-42 first flew in 1979): 14.53 m span, 13.23 m long.
 * Two thousand horsepower on a corporate twin: tanks on the wingtips, a T-tail, and
 * propellers so large that they clear the ground by the width of a hand.
 */
const POST = 12.3, METAL = 1.9, ENG = 2.5, LOW = -0.5, RISE = 0.087, ENGY = LOW + ENG * RISE + 0.24, TIP = 6.98;
const WHITE = '#f4f4f1', GREEN = '#1f5a44', RED = '#b8272c';
const white = 0xf4f4f1, shade = 0xdfe3e3, green = 0x1f5a44, red = 0xb8272c, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.05, -0.16, -0.28), oval(0.6, 0.33, 0.07, -0.49, -0.2), oval(METAL, 0.57, 0.32, -0.64, -0.12, 2.1, 2.3), oval(3.0, 0.66, 0.46, -0.68, -0.06, 2.2, 2.5), oval(3.75, 0.7, 0.92, -0.68, 0, 2.3, 2.6), oval(4.5, 0.71, 1.0, -0.68, 0.02, 2.3, 2.7), oval(8.7, 0.69, 0.98, -0.64, 0.04, 2.3, 2.7), oval(10.5, 0.42, 0.86, -0.22, 0.26, 2.2, 2.4), oval(POST, 0.08, 0.7, 0.32, 0.5),
]);
const W = cranked([[0, 4.55], [1.1, 4.6], [3.0, 5.15], [TIP, 5.72]], [[0, 7.45], [3.0, 7.2], [TIP, 6.65]], 0.5);
const climb = (z: number): number => Math.max(0, z - 8) * 0.1;
const LINES: Stripe[] = [
  { z0: 0.5, z1: 12.0, hi: (z) => -0.04 + climb(z), lo: (z) => -0.22 + climb(z) * 0.95, color: green },
  { z0: 0.7, z1: 11.7, hi: (z) => -0.27 + climb(z) * 0.9, lo: (z) => -0.32 + climb(z) * 0.9, color: red },
];
const HULL: [number, number][] = [[0, white], [0.6, white], [METAL, shade], [3.0, white], [3.75, white], [4.5, shade], [8.7, white], [10.5, shade]];

export const CHEYENNE: Airframe = {
  key: 'cheyenne', insignia: 'star43', scale: 0.76, offset: V(0, 1.1, -5.2), body, post: POST, metal: [0, METAL], girth: 1.6, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: LOW, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.7], taut: true, aileron: { x0: 4.4, x1: 6.7, chord: 0.32 }, sheet: 2048 }],
  cockpit: { z: 3.8, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 12.8, y: 3.06, thick: 0.12, stab: sharp([0, 11.88], [3.2, 12.42], [3.3, 12.78], [0, 12.78]), elev: sharp([0.06, 12.82], [3.3, 12.82], [3.24, 13.02], [0.06, 13.23]),
    ...sweptFin(11.95, 0.7, 0.33, [0.42, 3.02], [[9.0, 0.96], [10.6, 1.12], [11.85, 3.02]], [[13.05, 3.02], [12.6, 0.46]]),
  },
  retract: { x: 2.5, y: -1.62, z: 6.1, r: 0.3, top: -0.5, door: white, leg: 0.06, third: { y: -1.66, z: 1.95, r: 0.24, top: -0.55 } },
  muzzles: [V(-4.3, -0.05, 5.1), V(4.3, -0.05, 5.1)],
  prop: { radius: 1.35, z: 2.75, x: ENG, y: ENGY, blades: 4, tip: 0xe9e6dc },
  paint: {
    seed: 400, tape: [WHITE, WHITE],
    top: (r) => r.base({ c: WHITE, r: 0.3 }), under: (r) => r.base({ c: WHITE, r: 0.38 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [3.05, 9.0, 10.9], []); stripes(r, LINES); r.text('N400BM', 10.0, 0.3, 0.24, GREEN); r.text('Cheyenne', 8.75, 0.42, 0.15, RED); },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [0.9], []); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.3 }); r.fill((c) => { c.moveTo(10.4, 0.7); c.lineTo(12.1, 3.1); c.lineTo(12.6, 3.1); c.lineTo(11.4, 0.7); }, { c: GREEN, r: 0.35 }); r.fill((c) => { c.moveTo(11.6, 0.7); c.lineTo(12.45, 2.4); c.lineTo(12.6, 0.7); }, { c: RED, r: 0.35 }); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.33 }); r.fill((c) => { c.moveTo(0, -11.7); c.lineTo(3.4, -12.3); c.lineTo(3.4, -12.52); c.lineTo(0, -12.0); }, { c: '#30353a', r: 0.5 }); },
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade], under: shade, tailplane: white, fin: green, rudder: [red] },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.25, 0.5, 0.12), 'alu', 0, p);
    b.facets([...pane(body, 3.06, 3.7, 0.05, 0.5), ...pane(body, 3.12, 3.76, 0.58, 1.0), ...pane(body, 3.86, 4.3, 0.76, 1.1), ...[0, 1, 2, 3, 4].flatMap((i) => pane(body, 4.75 + i * 0.68, 5.18 + i * 0.68, 0.82, 1.12))], WINDOW);
    b.blob(0.11, 0.11, 0.62, white, 0, 3.08, 12.5); b.blob(0.06, 0.06, 0.08, 0xb0202a, 0, 3.2, 12.4);
    b.strut(V(0, 0.96, 6.6), V(0, 1.4, 6.85), 0.02, white, 5);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.14, 0.12, 11.0), V(s * 0.3, -0.12, 11.9), 0.03, white, 5);
      b.on(s);
      turboPod(b, s * ENG, ENGY, 2.88, 1.1, white);
      for (const q of [-1, 1]) b.box(0.02, 0.07, 2.2, green, s * ENG + q * 0.445, ENGY + 0.04, 5.0);
      const p = b.at(0, s, TIP - 0.02, 0.4, true), y = p.y - 0.02, t = (z: number, r: number) => oval(z, r, y + r, y - r);
      b.fairing([t(5.0, 0.03), t(5.4, 0.17), t(6.1, 0.27), t(6.9, 0.25), t(7.7, 0.12), t(8.2, 0.02)], white, s * (TIP + 0.01));
      b.box(0.02, 0.06, 1.5, green, s * (TIP + 0.275), y, 6.5);
      b.blob(0.05, 0.05, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, s * (TIP + 0.05), y + 0.02, 5.0);
      b.on(0);
    }
  },
};
